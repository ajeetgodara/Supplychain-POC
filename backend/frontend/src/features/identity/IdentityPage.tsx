import { useEffect } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { api } from '../../api/client';
import type { RegisterUserBody, ChainUser } from '../../api/types';
import { SectionCard } from '../../components/SectionCard';
import { ResultBlock } from '../../components/ResultBlock';
import { SessionPanel } from '../../components/SessionPanel';
import { useSessionStore } from '../../store/session';
import { getErrorMessage } from '../../lib/errors';

const inputClass =
  'w-full rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm shadow-inner focus:border-slate-500 focus:outline-none focus:ring-2 focus:ring-slate-500/40';

type RegisterRoleForm = { role: string };
type FetchUserForm = { id: string };

export default function IdentityPage() {
  return (
    <div className="space-y-6">
      <SessionPanel />
      <div className="grid gap-6 lg:grid-cols-2">
        <EnrollAdminCard />
        <RegisterRoleCard />
        <RegisterUserCard />
        <GetUserCard />
      </div>
    </div>
  );
}

function EnrollAdminCard() {
  const mutation = useMutation({
    mutationFn: () => api.enrollAdmin(),
  });

  return (
    <SectionCard
      title="Enroll admin"
      subtitle="Initializes the Fabric admin identity (admin/adminpw) inside the wallet."
    >
      <button
        type="button"
        onClick={() => mutation.mutate()}
        disabled={mutation.isPending}
        className="rounded-2xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {mutation.isPending ? 'Enrolling…' : 'Enroll admin'}
      </button>
      <ResultBlock
        data={mutation.isSuccess ? mutation.data : undefined}
        error={mutation.isError ? getErrorMessage(mutation.error) : undefined}
      />
    </SectionCard>
  );
}

function RegisterRoleCard() {
  const form = useForm<RegisterRoleForm>({ defaultValues: { role: '' } });
  const mutation = useMutation({
    mutationFn: ({ role }: RegisterRoleForm) => api.registerRole(role.trim()),
    onSuccess: () => form.reset(),
  });

  return (
    <SectionCard
      title="Register Fabric role"
      subtitle="Creates and enrolls a new Fabric identity with the specified role attribute."
    >
      <form
        className="space-y-4"
        onSubmit={form.handleSubmit((values) => mutation.mutate(values))}
      >
        <label className="block text-sm font-medium text-slate-600">
          Role name
          <input
            {...form.register('role', { required: true })}
            placeholder="manufacturer"
            className={`${inputClass} mt-1`}
          />
        </label>
        <button
          type="submit"
          disabled={mutation.isPending}
          className="rounded-2xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {mutation.isPending ? 'Registering…' : 'Register role'}
        </button>
      </form>
      <ResultBlock
        data={mutation.isSuccess ? mutation.data : undefined}
        error={mutation.isError ? getErrorMessage(mutation.error) : undefined}
      />
    </SectionCard>
  );
}

function RegisterUserCard() {
  const { role } = useSessionStore();
  const form = useForm<RegisterUserBody>({
    defaultValues: { id: '', name: '', role: role ?? '' },
  });

  useEffect(() => {
    form.reset({ ...form.getValues(), role: role ?? '' });
  }, [role, form]);

  const mutation = useMutation({
    mutationFn: (values: RegisterUserBody) => api.registerUser(values),
    onSuccess: () => form.reset({ id: '', name: '', role: role ?? '' }),
  });

  return (
    <SectionCard
      title="Register on-chain user"
      subtitle="Invokes RegisterUser chaincode with id, name and role."
    >
      <form
        className="space-y-4"
        onSubmit={form.handleSubmit((values) => mutation.mutate(values))}
      >
        <label className="block text-sm font-medium text-slate-600">
          User ID
          <input
            {...form.register('id', { required: true })}
            className={`${inputClass} mt-1`}
            placeholder="user01"
          />
        </label>
        <label className="block text-sm font-medium text-slate-600">
          Name
          <input
            {...form.register('name', { required: true })}
            className={`${inputClass} mt-1`}
            placeholder="Jane Doe"
          />
        </label>
        <label className="block text-sm font-medium text-slate-600">
          Role
          <input
            {...form.register('role', { required: true })}
            className={`${inputClass} mt-1`}
            placeholder="manufacturer"
          />
        </label>
        <button
          type="submit"
          disabled={mutation.isPending}
          className="rounded-2xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {mutation.isPending ? 'Registering…' : 'Register user'}
        </button>
      </form>
      <ResultBlock
        data={mutation.isSuccess ? mutation.data : undefined}
        error={mutation.isError ? getErrorMessage(mutation.error) : undefined}
      />
    </SectionCard>
  );
}

function GetUserCard() {
  const form = useForm<FetchUserForm>({ defaultValues: { id: '' } });
  const mutation = useMutation({
    mutationFn: ({ id }: FetchUserForm) => api.getUser(id),
  });

  return (
    <SectionCard
      title="Lookup user"
      subtitle="Evaluates GetUser chaincode query for the specified id."
    >
      <form
        className="space-y-4"
        onSubmit={form.handleSubmit((values) => mutation.mutate(values))}
      >
        <label className="block text-sm font-medium text-slate-600">
          User ID
          <input
            {...form.register('id', { required: true })}
            className={`${inputClass} mt-1`}
            placeholder="user01"
          />
        </label>
        <button
          type="submit"
          disabled={mutation.isPending}
          className="rounded-2xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {mutation.isPending ? 'Fetching…' : 'Get user'}
        </button>
      </form>
      <ResultBlock
        data={mutation.isSuccess ? (mutation.data as ChainUser) : undefined}
        error={mutation.isError ? getErrorMessage(mutation.error) : undefined}
      />
    </SectionCard>
  );
}

