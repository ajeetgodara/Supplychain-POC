import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { api } from '../../api/client';
import type { RegisterUserBody, ChainUser } from '../../api/types';
import { SectionCard } from '../../components/SectionCard';
import { ResultBlock } from '../../components/ResultBlock';
import { getErrorMessage } from '../../lib/errors';
import { ROLES } from '../../lib/constants';

type FetchUserForm = { id: string };

export function RegisterUserSection() {
  const form = useForm<RegisterUserBody>({
    defaultValues: { name: '', role: '' },
  });

  const mutation = useMutation({
    mutationFn: (values: RegisterUserBody) => api.registerUser(values),
    onSuccess: () => form.reset({ name: '', role: '' }),
  });

  return (
    <SectionCard
      title="Register User"
      subtitle="Register a new user on the blockchain ledger"
    >
      <form
        className="space-y-5"
        onSubmit={form.handleSubmit((values) => mutation.mutate(values))}
      >
        {/* <label className="block space-y-2">
          <span className="text-sm font-semibold text-slate-700">
            User ID <span className="text-red-500">*</span>
          </span>
          <input
            {...form.register('id', { required: 'User ID is required' })}
            className="input-field"
            placeholder="e.g. M1"
          />
          {form.formState.errors.id && (
            <p className="text-xs text-red-600">{form.formState.errors.id.message}</p>
          )}
        </label> */}
        
        <label className="block space-y-2">
          <span className="text-sm font-semibold text-slate-700">
            Name <span className="text-red-500">*</span>
          </span>
          <input
            {...form.register('name', { required: 'Name is required' })}
            className="input-field"
            placeholder="e.g. John Manufacturer"
          />
          {form.formState.errors.name && (
            <p className="text-xs text-red-600">{form.formState.errors.name.message}</p>
          )}
        </label>
        <label className="block space-y-2">
          <span className="text-sm font-semibold text-slate-700">
            Role <span className="text-red-500">*</span>
          </span>
          <select
            {...form.register('role', { required: 'Role is required' })}
            className="input-field"
          >
            <option value=""><>ROLE</></option>
            {ROLES.map((role) => (
              <option key={role} value={role}>
                {role.charAt(0).toUpperCase() + role.slice(1)}
              </option>
            ))}
          </select>
          {form.formState.errors.role && (
            <p className="text-xs text-red-600">{form.formState.errors.role.message}</p>
          )}
        </label>
        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => form.reset()}
            className="btn-secondary"
          >
            Clear
          </button>
          <button type="submit" disabled={mutation.isPending} className="btn-primary">
            {mutation.isPending ? 'Registering...' : 'Register User'}
          </button>
        </div>
      </form>
      <ResultBlock
        data={mutation.isSuccess ? mutation.data : undefined}
        error={mutation.isError ? getErrorMessage(mutation.error) : undefined}
      />
    </SectionCard>
  );
}

export function GetUserSection() {
  const form = useForm<FetchUserForm>({ defaultValues: { id: '' } });
  const mutation = useMutation({
    mutationFn: ({ id }: FetchUserForm) => api.getUser(id),
  });

  return (
    <SectionCard
      title="Get User"
      subtitle="Retrieve user information from the ledger"
    >
      <form
        className="space-y-5"
        onSubmit={form.handleSubmit((values) => mutation.mutate(values))}
      >
        <label className="block space-y-2">
          <span className="text-sm font-semibold text-slate-700">
            User ID <span className="text-red-500">*</span>
          </span>
          <input
            {...form.register('id', { required: 'User ID is required' })}
            className="input-field"
            placeholder="e.g. M1"
          />
          {form.formState.errors.id && (
            <p className="text-xs text-red-600">{form.formState.errors.id.message}</p>
          )}
        </label>
        <div className="flex justify-end">
          <button type="submit" disabled={mutation.isPending} className="btn-primary">
            {mutation.isPending ? 'Fetching...' : 'Get User'}
          </button>
        </div>
      </form>
      <ResultBlock
        data={mutation.isSuccess ? (mutation.data as ChainUser) : undefined}
        error={mutation.isError ? getErrorMessage(mutation.error) : undefined}
      />
    </SectionCard>
  );
}
