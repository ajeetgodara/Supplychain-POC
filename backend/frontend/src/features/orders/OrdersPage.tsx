import { useEffect } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { api } from '../../api/client';
import type {
  AssignCourierBody,
  ConfirmDeliveryBody,
  CreateOrderBody,
  Order,
} from '../../api/types';
import { SectionCard } from '../../components/SectionCard';
import { ResultBlock } from '../../components/ResultBlock';
import { SessionPanel } from '../../components/SessionPanel';
import { useSessionStore } from '../../store/session';
import { getErrorMessage } from '../../lib/errors';

const inputClass =
  'w-full rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm shadow-inner focus:border-slate-500 focus:outline-none focus:ring-2 focus:ring-slate-500/40';

type ListOrdersForm = { callerId: string };
type GetOrderForm = { callerId: string; orderID: string };

export default function OrdersPage() {
  return (
    <div className="space-y-6">
      <SessionPanel />
      <div className="space-y-6">
        <CreateOrderCard />
        <div className="grid gap-6 lg:grid-cols-2">
          <AssignCourierCard />
          <ConfirmDeliveryCard />
          <GetAllOrdersCard />
          <GetOrderCard />
        </div>
      </div>
    </div>
  );
}

function CreateOrderCard() {
  const { identity } = useSessionStore();
  const form = useForm<CreateOrderBody>({
    defaultValues: {
      callerId: identity ?? '',
      orderID: '',
      productID: '',
      quantity: 1,
      buyer: '',
      seller: '',
    },
  });
  useEffect(() => {
    form.reset({ ...form.getValues(), callerId: identity ?? '' });
  }, [identity, form]);

  const mutation = useMutation({
    mutationFn: (values: CreateOrderBody) => api.createOrder(values),
    onSuccess: () =>
      form.reset({
        callerId: identity ?? '',
        orderID: '',
        productID: '',
        quantity: 1,
        buyer: '',
        seller: '',
      }),
  });

  return (
    <SectionCard
      title="Create order"
      subtitle="Creates an order linking buyer, seller and product."
    >
      <form
        className="grid gap-4 md:grid-cols-2"
        onSubmit={form.handleSubmit((values) => mutation.mutate(values))}
      >
        <label className="text-sm font-medium text-slate-600">
          Caller ID
          <input
            {...form.register('callerId', { required: true })}
            className={`${inputClass} mt-1`}
            placeholder="buyer"
          />
        </label>
        <label className="text-sm font-medium text-slate-600">
          Order ID
          <input
            {...form.register('orderID', { required: true })}
            className={`${inputClass} mt-1`}
            placeholder="order01"
          />
        </label>
        <label className="text-sm font-medium text-slate-600">
          Product ID
          <input
            {...form.register('productID', { required: true })}
            className={`${inputClass} mt-1`}
            placeholder="prod01"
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
        <label className="text-sm font-medium text-slate-600">
          Buyer
          <input
            {...form.register('buyer', { required: true })}
            className={`${inputClass} mt-1`}
            placeholder="retailer"
          />
        </label>
        <label className="text-sm font-medium text-slate-600">
          Seller
          <input
            {...form.register('seller', { required: true })}
            className={`${inputClass} mt-1`}
            placeholder="manufacturer"
          />
        </label>
        <div className="md:col-span-2">
          <button
            type="submit"
            disabled={mutation.isPending}
            className="rounded-2xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {mutation.isPending ? 'Creating…' : 'Create order'}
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

function AssignCourierCard() {
  const { identity } = useSessionStore();
  const form = useForm<AssignCourierBody>({
    defaultValues: { callerId: identity ?? '', orderID: '', courierID: '' },
  });
  useEffect(() => {
    form.reset({ ...form.getValues(), callerId: identity ?? '' });
  }, [identity, form]);
  const mutation = useMutation({
    mutationFn: (values: AssignCourierBody) => api.assignCourier(values),
  });

  return (
    <SectionCard
      title="Assign courier"
      subtitle="Calls AssignCourier with callerId, orderID and courierID."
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
          />
        </label>
        <label className="block text-sm font-medium text-slate-600">
          Order ID
          <input
            {...form.register('orderID', { required: true })}
            className={`${inputClass} mt-1`}
          />
        </label>
        <label className="block text-sm font-medium text-slate-600">
          Courier ID
          <input
            {...form.register('courierID', { required: true })}
            className={`${inputClass} mt-1`}
          />
        </label>
        <button
          type="submit"
          disabled={mutation.isPending}
          className="rounded-2xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {mutation.isPending ? 'Assigning…' : 'Assign courier'}
        </button>
      </form>
      <ResultBlock
        data={mutation.isSuccess ? mutation.data : undefined}
        error={mutation.isError ? getErrorMessage(mutation.error) : undefined}
      />
    </SectionCard>
  );
}

function ConfirmDeliveryCard() {
  const { identity } = useSessionStore();
  const form = useForm<ConfirmDeliveryBody>({
    defaultValues: { callerId: identity ?? '', orderID: '', status: 'DELIVERED' },
  });
  useEffect(() => {
    form.reset({ ...form.getValues(), callerId: identity ?? '' });
  }, [identity, form]);
  const mutation = useMutation({
    mutationFn: (values: ConfirmDeliveryBody) => api.confirmDelivery(values),
  });

  return (
    <SectionCard
      title="Confirm delivery"
      subtitle="Updates status via ConfirmDelivery (e.g. DELIVERED, FAILED)."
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
          />
        </label>
        <label className="block text-sm font-medium text-slate-600">
          Order ID
          <input
            {...form.register('orderID', { required: true })}
            className={`${inputClass} mt-1`}
          />
        </label>
        <label className="block text-sm font-medium text-slate-600">
          Status
          <input
            {...form.register('status', { required: true })}
            className={`${inputClass} mt-1`}
            placeholder="DELIVERED"
          />
        </label>
        <button
          type="submit"
          disabled={mutation.isPending}
          className="rounded-2xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {mutation.isPending ? 'Updating…' : 'Confirm delivery'}
        </button>
      </form>
      <ResultBlock
        data={mutation.isSuccess ? mutation.data : undefined}
        error={mutation.isError ? getErrorMessage(mutation.error) : undefined}
      />
    </SectionCard>
  );
}

function GetAllOrdersCard() {
  const { identity } = useSessionStore();
  const form = useForm<ListOrdersForm>({ defaultValues: { callerId: identity ?? '' } });
  useEffect(() => {
    form.reset({ ...form.getValues(), callerId: identity ?? '' });
  }, [identity, form]);
  const mutation = useMutation({
    mutationFn: ({ callerId }: ListOrdersForm) => api.getAllOrders(callerId),
  });

  return (
    <SectionCard
      title="Get all orders"
      subtitle="Reads every order visible to the caller."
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
          {mutation.isPending ? 'Fetching…' : 'Fetch orders'}
        </button>
      </form>
      <ResultBlock
        data={mutation.isSuccess ? (mutation.data as Order[]) : undefined}
        error={mutation.isError ? getErrorMessage(mutation.error) : undefined}
      />
    </SectionCard>
  );
}

function GetOrderCard() {
  const { identity } = useSessionStore();
  const form = useForm<GetOrderForm>({
    defaultValues: { callerId: identity ?? '', orderID: '' },
  });
  useEffect(() => {
    form.reset({ ...form.getValues(), callerId: identity ?? '' });
  }, [identity, form]);
  const mutation = useMutation({
    mutationFn: ({ callerId, orderID }: GetOrderForm) => api.getOrder(callerId, orderID),
  });

  return (
    <SectionCard title="Get order" subtitle="Reads a single order by ID.">
      <form
        className="space-y-4"
        onSubmit={form.handleSubmit((values) => mutation.mutate(values))}
      >
        <label className="block text-sm font-medium text-slate-600">
          Caller ID
          <input
            {...form.register('callerId', { required: true })}
            className={`${inputClass} mt-1`}
          />
        </label>
        <label className="block text-sm font-medium text-slate-600">
          Order ID
          <input
            {...form.register('orderID', { required: true })}
            className={`${inputClass} mt-1`}
          />
        </label>
        <button
          type="submit"
          disabled={mutation.isPending}
          className="rounded-2xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {mutation.isPending ? 'Fetching…' : 'Fetch order'}
        </button>
      </form>
      <ResultBlock
        data={mutation.isSuccess ? (mutation.data as Order) : undefined}
        error={mutation.isError ? getErrorMessage(mutation.error) : undefined}
      />
    </SectionCard>
  );
}

