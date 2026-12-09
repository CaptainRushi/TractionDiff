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
const anon = createClient(url, anonKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

let failures = 0;
function check(name: string, ok: boolean) {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}`);
  if (!ok) failures += 1;
}

const stamp = Date.now();
const passwordA = crypto.randomUUID();
const passwordB = crypto.randomUUID();
const emailA = `rls-test-a-${stamp}@example.com`;
const emailB = `rls-test-b-${stamp}@example.com`;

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
  const asA = createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const asB = createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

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
  check('user A inserts own project', !projectError && Boolean(project));
  const projectId = project?.id;

  if (projectId) {
    const { data: bRead } = await asB.from('projects').select('id').eq('id', projectId);
    check('user B cannot read user A project', (bRead?.length ?? 0) === 0);

    const { data: bUpdate } = await asB
      .from('projects')
      .update({ name: 'hacked' })
      .eq('id', projectId)
      .select('id');
    check('user B cannot update user A project', (bUpdate?.length ?? 0) === 0);

    const { error: bChildInsert } = await asB.from('project_features').insert({
      project_id: projectId,
      feature_name: 'forged',
      category: 'differentiator',
      source_ref: 'forged',
      technical_description: 'forged',
      buyer_outcome: 'forged',
    });
    check('user B cannot insert child rows into user A project', Boolean(bChildInsert));

    const { data: bChildRead } = await asB
      .from('project_features')
      .select('id')
      .eq('project_id', projectId);
    check('user B cannot read user A child rows', (bChildRead?.length ?? 0) === 0);
  }

  const { error: integrationError } = await asA.from('user_integrations').insert({
    user_id: userA.id,
    github_login: 'rls-test-a',
    provider_token: 'not-a-real-token',
  });
  check('user A writes own integration row', !integrationError);

  const { data: bIntegration } = await asB
    .from('user_integrations')
    .select('user_id')
    .eq('user_id', userA.id);
  check('user B cannot read user A integration row', (bIntegration?.length ?? 0) === 0);

  const { data: anonProjects } = await anon.from('projects').select('id');
  check('anonymous cannot read projects', (anonProjects?.length ?? 0) === 0);

  const { data: anonFeatures } = await anon.from('project_features').select('id');
  check('anonymous cannot read child rows', (anonFeatures?.length ?? 0) === 0);
} finally {
  await admin.auth.admin.deleteUser(userA.id);
  await admin.auth.admin.deleteUser(userB.id);
}

console.log(failures ? `\n${failures} RLS check(s) failed` : '\nAll RLS checks passed');
process.exit(failures ? 1 : 0);
