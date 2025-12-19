import { useEffect } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { api } from '../../api/client';
import type { CreateProductBody, Product } from '../../api/types';
import { SectionCard } from '../../components/SectionCard';
import { ResultBlock } from '../../components/ResultBlock';
import { SessionPanel } from '../../components/SessionPanel';
import { useSessionStore } from '../../store/session';
import { getErrorMessage } from '../../lib/errors';

const inputClass =
  'w-full rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm shadow-inner focus:border-slate-500 focus:outline-none focus:ring-2 focus:ring-slate-500/40';

type ListProductsForm = { requesterId: string };
type MyStockForm = { callerId: string };

export default function ProductsPage() {
  return (
    <div className="space-y-6">
      <SessionPanel />
      <div className="space-y-6">
        <CreateProductCard />
        <div className="grid gap-6 lg:grid-cols-2">
          <GetAllProductsCard />
          <GetMyStockCard />
        </div>
      </div>
    </div>
  );
}

function CreateProductCard() {
  const { identity } = useSessionStore();
  const form = useForm<CreateProductBody>({
    defaultValues: {
      creatorID: identity ?? '',
      id: '',
      name: '',
      description: '',
      owner: '',
      status: '',
      quantity: 1,
    },
  });

  useEffect(() => {
    form.reset({
      ...form.getValues(),
      creatorID: identity ?? '',
    });
  }, [identity, form]);

  const mutation = useMutation({
    mutationFn: (values: CreateProductBody) => api.createProduct(values),
    onSuccess: () =>
      form.reset({
        creatorID: identity ?? '',
        id: '',
        name: '',
        description: '',
        owner: '',
        status: '',
        quantity: 1,
      }),
  });

  return (
    <SectionCard
      title="Create product"
      subtitle="Submits CreateProduct with the provided metadata and quantity."
    >
      <form
        className="grid gap-4 md:grid-cols-2"
        onSubmit={form.handleSubmit((values) => mutation.mutate(values))}
      >
        <label className="text-sm font-medium text-slate-600">
          Creator ID
          <input
            {...form.register('creatorID', { required: true })}
            className={`${inputClass} mt-1`}
            placeholder="manufacturer"
          />
        </label>
        <label className="text-sm font-medium text-slate-600">
          Product ID
          <input
            {...form.register('id', { required: true })}
            className={`${inputClass} mt-1`}
            placeholder="prod01"
          />
        </label>
        <label className="text-sm font-medium text-slate-600">
          Name
          <input
            {...form.register('name', { required: true })}
            className={`${inputClass} mt-1`}
            placeholder="A+ Widget"
          />
        </label>
        <label className="text-sm font-medium text-slate-600">
          Owner
          <input
            {...form.register('owner', { required: true })}
            className={`${inputClass} mt-1`}
            placeholder="manufacturer"
          />
        </label>
        <label className="text-sm font-medium text-slate-600 md:col-span-2">
          Description
          <textarea
            {...form.register('description')}
            className={`${inputClass} mt-1 min-h-[80px]`}
            placeholder="Optional description"
          />
        </label>
        <label className="text-sm font-medium text-slate-600">
          Status
          <input
            {...form.register('status')}
            className={`${inputClass} mt-1`}
            placeholder="in-production"
          />
        </label>
        <label className="text-sm font-medium text-slate-600">
          Quantity
          <input
            type="number"
            {...form.register('quantity', { required: true, valueAsNumber: true, min: 1 })}
            className={`${inputClass} mt-1`}
            placeholder="1"
          />
        </label>
        <div className="md:col-span-2">
          <button
            type="submit"
            disabled={mutation.isPending}
            className="rounded-2xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {mutation.isPending ? 'Creating…' : 'Create product'}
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

function GetAllProductsCard() {
  const { identity } = useSessionStore();
  const form = useForm<ListProductsForm>({
    defaultValues: { requesterId: identity ?? '' },
  });
  useEffect(() => {
    form.reset({ ...form.getValues(), requesterId: identity ?? '' });
  }, [identity, form]);
  const mutation = useMutation({
    mutationFn: ({ requesterId }: ListProductsForm) => api.getAllProducts(requesterId),
  });

  return (
    <SectionCard
      title="Get all products"
      subtitle="Evaluates GetAllProducts scoped to the requester identity."
    >
      <form
        className="space-y-4"
        onSubmit={form.handleSubmit((values) => mutation.mutate(values))}
      >
        <label className="block text-sm font-medium text-slate-600">
          Requester ID
          <input
            {...form.register('requesterId', { required: true })}
            className={`${inputClass} mt-1`}
            placeholder="manufacturer"
          />
        </label>
        <button
          type="submit"
          disabled={mutation.isPending}
          className="rounded-2xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {mutation.isPending ? 'Fetching…' : 'Fetch products'}
        </button>
      </form>
      <ResultBlock
        data={mutation.isSuccess ? (mutation.data as Product[]) : undefined}
        error={mutation.isError ? getErrorMessage(mutation.error) : undefined}
      />
    </SectionCard>
  );
}

function GetMyStockCard() {
  const { identity } = useSessionStore();
  const form = useForm<MyStockForm>({ defaultValues: { callerId: identity ?? '' } });
  useEffect(() => {
    form.reset({ ...form.getValues(), callerId: identity ?? '' });
  }, [identity, form]);
  const mutation = useMutation({
    mutationFn: ({ callerId }: MyStockForm) => api.getMyStock(callerId),
  });

  return (
    <SectionCard
      title="Get my stock"
      subtitle="Evaluates GetMyStock for the current inventory owner."
    >
      <form
        className="space-y-4"
        onSubmit={form.handleSubmit((values) => mutation.mutate(values))}
      >
        <label className="block text-sm font-medium text-slate-600">
          Caller ID
          <input
            {...form.register('callerId', { required: true })}
            className={`${inputClass} mt-1`}
            placeholder="manufacturer"
          />
        </label>
        <button
          type="submit"
          disabled={mutation.isPending}
          className="rounded-2xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {mutation.isPending ? 'Fetching…' : 'Fetch stock'}
        </button>
      </form>
      <ResultBlock
        data={mutation.isSuccess ? (mutation.data as Product[]) : undefined}
        error={mutation.isError ? getErrorMessage(mutation.error) : undefined}
      />
    </SectionCard>
  );
}

