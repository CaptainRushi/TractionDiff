// Proves RLS against a real Supabase project. Needs:
//   NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY
// Run: npm run verify:rls   (creates and deletes two throwaway users)
import { createClient } from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !anonKey || !serviceKey) {
  console.error(
    'Missing NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY or SUPABASE_SERVICE_ROLE_KEY.',
  );
  process.exit(1);
}

const admin = createClient(url, serviceKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});
const newAnonClient = () =>
  createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false } });

let failures = 0;
function check(name: string, ok: boolean, detail?: string) {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok || !detail ? '' : `  (${detail})`}`);
  if (!ok) failures += 1;
}
// A read is denied only when the request succeeded AND returned no rows.
// A failed request must never count as denial.
function readDenied(name: string, error: { message: string } | null, rows: unknown[] | null) {
  check(name, !error && (rows?.length ?? 0) === 0, error?.message ?? `${rows?.length ?? 'null'} row(s)`);
}
function writeDenied(
  name: string,
  error: { message: string } | null,
  rows: unknown[] | null,
) {
  check(name, !error && (rows?.length ?? 0) === 0, error?.message);
}

const stamp = Date.now();
const passwordA = crypto.randomUUID();
const passwordB = crypto.randomUUID();
const emailA = `rls-test-a-${stamp}@example.com`;
const emailB = `rls-test-b-${stamp}@example.com`;
const waitlistEmail = `rls-waitlist-${stamp}@example.com`;

const { data: createdA, error: createAError } = await admin.auth.admin.createUser({
  email: emailA,
  password: passwordA,
  email_confirm: true,
});
const { data: createdB, error: createBError } = await admin.auth.admin.createUser({
  email: emailB,
  password: passwordB,
  email_confirm: true,
});
const userA = createdA.user;
const userB = createdB.user;

if (createAError || createBError || !userA || !userB) {
  console.error('Could not create test users:', createAError?.message ?? createBError?.message);
  process.exit(1);
}

try {
  const asA = newAnonClient();
  const asB = newAnonClient();
  const anon = newAnonClient();

  const { error: signInAError } = await asA.auth.signInWithPassword({
    email: emailA,
    password: passwordA,
  });
  const { error: signInBError } = await asB.auth.signInWithPassword({
    email: emailB,
    password: passwordB,
  });
  check('both test users can sign in', !signInAError && !signInBError);

  const { data: project, error: projectError } = await asA
    .from('projects')
    .insert({ user_id: userA.id, name: 'RLS test project' })
    .select('id')
    .single();
  check('user A inserts own project', !projectError && Boolean(project), projectError?.message);
  const projectId = project?.id;
  if (!projectId) throw new Error('fixture project was not created');

  // Cross-user isolation on the parent.
  const { data: bRead, error: bReadError } = await asB
    .from('projects')
    .select('id')
    .eq('id', projectId);
  readDenied('user B cannot read user A project', bReadError, bRead);

  const { data: bUpdate, error: bUpdateError } = await asB
    .from('projects')
    .update({ name: 'hacked' })
    .eq('id', projectId)
    .select('id');
  writeDenied('user B cannot update user A project', bUpdateError, bUpdate);

  const { data: bDelete, error: bDeleteError } = await asB
    .from('projects')
    .delete()
    .eq('id', projectId)
    .select('id');
  writeDenied('user B cannot delete user A project', bDeleteError, bDelete);

  // Users must never fabricate findings, even in their own project.
  const { error: aChildInsertError } = await asA.from('project_features').insert({
    project_id: projectId,
    feature_name: 'forged',
    category: 'differentiator',
    source_ref: 'forged',
    technical_description: 'forged',
    buyer_outcome: 'forged',
  });
  check('user A cannot fabricate child findings', Boolean(aChildInsertError), aChildInsertError?.message);

  // Service-role fixtures, as the Inngest job would write them.
  const { data: feature } = await admin
    .from('project_features')
    .insert({
      project_id: projectId,
      feature_name: 'real feature',
      category: 'differentiator',
      source_ref: 'README.md',
      technical_description: 'real',
      buyer_outcome: 'real',
    })
    .select('id')
    .single();
  const { data: signal } = await admin
    .from('radar_signals')
    .insert({
      project_id: projectId,
      platform: 'hn',
      external_url: `https://example.com/rls-${stamp}`,
      post_snippet: 'need',
      pain_intent_score: 80,
    })
    .select('id')
    .single();
  const { data: payment } = await admin
    .from('payments')
    .insert({
      user_id: userA.id,
      project_id: projectId,
      provider: 'stripe',
      provider_event_id: `evt_${stamp}`,
      amount_cents: 2900,
      product_key: 'validation_pass',
    })
    .select('id')
    .single();
  const { data: entitlement } = await admin
    .from('entitlements')
    .insert({ user_id: userA.id, project_id: projectId, tier: 'validation_pass' })
    .select('id')
    .single();
  const { data: audit } = await admin
    .from('copy_audits')
    .insert({
      project_id: projectId,
      source_type: 'readme',
      rewritten_hero: 'Real hero',
      rewritten_subheadline: 'Real subheadline',
    })
    .select('id')
    .single();
  const { data: guardrail } = await admin
    .from('channel_guardrails')
    .insert({ project_id: projectId })
    .select('id')
    .single();
  const { data: scanEvent } = await admin
    .from('scan_events')
    .insert({ project_id: projectId, step: 'rls.test', status: 'ok' })
    .select('id')
    .single();
  check(
    'fixtures created',
    Boolean(feature && signal && payment && entitlement && audit && guardrail && scanEvent),
  );

  // Cross-user isolation on children and billing.
  const { data: bFeature, error: bFeatureError } = await asB
    .from('project_features')
    .select('id')
    .eq('project_id', projectId);
  readDenied('user B cannot read user A features', bFeatureError, bFeature);

  for (const [table, id, label] of [
    ['copy_audits', audit?.id, 'copy audits'],
    ['channel_guardrails', guardrail?.id, 'channel guardrails'],
    ['scan_events', scanEvent?.id, 'scan events'],
  ] as const) {
    if (!id) continue;
    const { data, error } = await asB.from(table).select('id').eq('id', id);
    readDenied(`user B cannot read user A ${label}`, error, data);
  }

  if (signal) {
    const { data: bSignalUpdate, error: bSignalUpdateError } = await asB
      .from('radar_signals')
      .update({ status: 'dismissed' })
      .eq('id', signal.id)
      .select('id');
    writeDenied('user B cannot update user A radar signal', bSignalUpdateError, bSignalUpdate);
  }

  const { data: bPayment, error: bPaymentError } = await asB
    .from('payments')
    .select('id')
    .eq('user_id', userA.id);
  readDenied('user B cannot read user A payments', bPaymentError, bPayment);

  const { data: bEntitlement, error: bEntitlementError } = await asB
    .from('entitlements')
    .select('id')
    .eq('user_id', userA.id);
  readDenied('user B cannot read user A entitlements', bEntitlementError, bEntitlement);

  const { data: aPayment } = await asA.from('payments').select('id');
  check('user A reads own payment', (aPayment?.length ?? 0) === 1);

  const { error: aEntitlementInsertError } = await asA
    .from('entitlements')
    .insert({ user_id: userA.id, tier: 'copilot' });
  check(
    'user A cannot forge an entitlement',
    Boolean(aEntitlementInsertError),
    aEntitlementInsertError?.message,
  );

  if (payment) {
    const { data: aPaymentUpdate, error: aPaymentUpdateError } = await asA
      .from('payments')
      .update({ amount_cents: 1 })
      .eq('id', payment.id)
      .select('id');
    writeDenied('user A cannot edit a payment', aPaymentUpdateError, aPaymentUpdate);
  }

  // Anonymous access.
  // Modular payloads enforce payment at the database boundary, not only in HTML.
  const keys = ['block_01_xray', 'block_02_audit_100', 'block_03_feature_triage'];
  const { error: metadataError } = await admin.from('project_blocks').insert(keys.map((block_key) => ({ project_id: projectId, block_key, status: 'ready' })));
  const { error: payloadError } = await admin.from('project_block_payloads').insert(keys.map((block_key) => ({ project_id: projectId, block_key, payload: { test_marker: block_key } })));
  check('modular report fixtures landed', !metadataError && !payloadError, metadataError?.message ?? payloadError?.message);
  const { data: paidPayloads, error: paidReadError } = await asA.from('project_block_payloads').select('block_key').eq('project_id', projectId);
  check('paid owner reads all report payloads', !paidReadError && paidPayloads?.length === 3, paidReadError?.message);
  if (entitlement) {
    const { error: expireError } = await admin.from('entitlements').update({ expires_at: '2000-01-01T00:00:00Z' }).eq('id', entitlement.id);
    check('test entitlement expired', !expireError, expireError?.message);
  }
  const { data: freePayloads, error: freeReadError } = await asA.from('project_block_payloads').select('block_key').eq('project_id', projectId);
  check('expired/free owner reads only X-ray and audit', !freeReadError && freePayloads?.length === 2 && freePayloads.every((row) => row.block_key !== 'block_03_feature_triage'), freeReadError?.message);
  const { data: freeMetadata, error: freeMetadataError } = await asA.from('project_blocks').select('block_key').eq('project_id', projectId);
  check('free owner still reads all section metadata', !freeMetadataError && freeMetadata?.length === 3, freeMetadataError?.message);
  for (const [client, label] of [[asB, 'other user'], [anon, 'anonymous']] as const) {
    for (const table of ['project_blocks', 'project_block_payloads', 'scan_telemetry']) {
      const { data, error } = await client.from(table).select('*').eq('project_id', projectId);
      readDenied(`${label} cannot read modular ${table}`, error, data);
    }
  }
  const { error: forgePayloadError } = await asA.from('project_block_payloads').insert({ project_id: projectId, block_key: 'block_04_gaps_diff', payload: { forged: true } });
  check('owner cannot forge generated payloads', Boolean(forgePayloadError));
  const { error: secretContextError } = await asA.from('project_scan_context').select('*');
  check('owner cannot read retained source context', Boolean(secretContextError));

  for (const table of ['projects', 'project_features', 'copy_audits', 'competitors', 'radar_signals', 'channel_guardrails', 'scan_events', 'user_integrations', 'payments', 'entitlements', 'waitlist']) {
    const { data, error } = await anon.from(table).select('*').limit(5);
    if (table === 'user_integrations') {
      // Column grants deliberately deny this entire SELECT before RLS evaluates it.
      check('anonymous cannot read integration secrets', error?.code === '42501' || (!error && data?.length === 0), error?.message);
    } else readDenied(`anonymous cannot read ${table}`, error, data);
  }

  // 0006 granted table-level SELECT on tools_catalog; 0015 must expose every public column except embedding.
  const { error: catalogEmbeddingError } = await anon
    .from('tools_catalog')
    .select('slug,embedding')
    .limit(1);
  check(
    'anonymous cannot select tools_catalog.embedding',
    Boolean(catalogEmbeddingError) &&
      (catalogEmbeddingError?.code === '42501' ||
        /permission denied/i.test(catalogEmbeddingError?.message ?? '')),
    catalogEmbeddingError?.message ?? 'query succeeded',
  );
  const { data: publicCatalog, error: publicCatalogError } = await anon
    .from('tools_catalog')
    .select('slug,name,category')
    .limit(1);
  check(
    'anonymous reads public tools_catalog columns',
    !publicCatalogError && (publicCatalog?.length ?? 0) > 0,
    publicCatalogError?.message ?? 'no rows',
  );

  const { error: waitlistInsertError } = await anon
    .from('waitlist')
    .insert({ email: waitlistEmail });
  check('anonymous can join the waitlist', !waitlistInsertError, waitlistInsertError?.message);
  const { data: waitlistRow } = await admin
    .from('waitlist')
    .select('id')
    .eq('email', waitlistEmail);
  check('waitlist insert actually landed', (waitlistRow?.length ?? 0) === 1);

  // GitHub token column is server-only.
  const { error: tokenSelectError } = await asA
    .from('user_integrations')
    .select('provider_token')
    .eq('user_id', userA.id);
  check('user A cannot select provider_token', Boolean(tokenSelectError), tokenSelectError?.message);

  const { error: storeTokenError } = await asA.rpc('store_github_token', {
    p_login: 'rls-test-a',
    p_token: 'not-a-real-token',
  });
  check('user A can store own token via RPC', !storeTokenError, storeTokenError?.message);

  const { data: aIntegration } = await asA
    .from('user_integrations')
    .select('user_id, github_login')
    .eq('user_id', userA.id);
  check('user A reads own non-secret integration fields', (aIntegration?.length ?? 0) === 1);

  const { data: bIntegration, error: bIntegrationError } = await asB
    .from('user_integrations')
    .select('user_id')
    .eq('user_id', userA.id);
  readDenied('user B cannot read user A integration row', bIntegrationError, bIntegration);
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  failures += 1;
} finally {
  await admin.from('waitlist').delete().eq('email', waitlistEmail);
  await admin.auth.admin.deleteUser(userA.id);
  await admin.auth.admin.deleteUser(userB.id);
}

console.log(failures ? `\n${failures} RLS check(s) failed` : '\nAll RLS checks passed');
process.exit(failures ? 1 : 0);
