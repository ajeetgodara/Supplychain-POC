import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { api } from '../../api/client';
import { useUser } from '../../context/UserContext';
import type {
  AssignCourierBody,
  ConfirmDeliveryBody,
  CreateOrderBody,
  Order,
} from '../../api/types';
import { SectionCard } from '../../components/SectionCard';
import { ResultBlock } from '../../components/ResultBlock';
import { getErrorMessage } from '../../lib/errors';


type GetOrderForm = { callerId: string; orderID: string };

export function CreateOrderSection() {
  const { user } = useUser();
  const form = useForm<CreateOrderBody>({
    defaultValues: {
      callerId: '',
      productID: '',
      quantity: 1,
      buyer: '',
      seller: '',
    },
  });

  const mutation = useMutation({
    mutationFn: (values: CreateOrderBody) => api.createOrder({
      ...values,
      callerId: user?.ID || '',
      buyer: user?.ID || '', // Assuming buyer is the caller
      quantity: Number(values.quantity) || 1
    }),
    onSuccess: () =>
      form.reset({
        productID: '',
        quantity: 1,
        seller: '',
      }),
  });

  return (
    <SectionCard
      title="Create Order"
      subtitle="Purchase a product from a seller"
    >
      <form
        className="grid gap-5 md:grid-cols-2"
        onSubmit={form.handleSubmit((values) => mutation.mutate(values))}
      >
        {/* Caller ID and Buyer inferred from Context */}

        <label className="space-y-2">
          <span className="text-sm font-semibold text-slate-700">
            Product ID <span className="text-red-500">*</span>
          </span>
          <input
            {...form.register('productID', { required: 'Product ID is required' })}
            className="input-field"
            placeholder="e.g. PROD001"
          />
          {form.formState.errors.productID && (
            <p className="text-xs text-red-600">{form.formState.errors.productID.message}</p>
          )}
        </label>

        <label className="space-y-2">
          <span className="text-sm font-semibold text-slate-700">
            Quantity <span className="text-red-500">*</span>
          </span>
          <input
            type="number"
            {...form.register('quantity', {
              required: 'Quantity is required',
              valueAsNumber: true,
              min: { value: 1, message: 'Quantity must be at least 1' },
            })}
            className="input-field"
            placeholder="1"
            min="1"
          />
          {form.formState.errors.quantity && (
            <p className="text-xs text-red-600">{form.formState.errors.quantity.message}</p>
          )}
        </label>

        <label className="space-y-2 md:col-span-2">
          <span className="text-sm font-semibold text-slate-700">
            Seller ID <span className="text-red-500">*</span>
          </span>
          <input
            {...form.register('seller', { required: 'Seller is required' })}
            className="input-field"
            placeholder="e.g. manufacturer"
          />
          {form.formState.errors.seller && (
            <p className="text-xs text-red-600">{form.formState.errors.seller.message}</p>
          )}
        </label>

        <div className="md:col-span-2 flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => form.reset()}
            className="btn-secondary"
          >
            Clear
          </button>
          <button type="submit" disabled={mutation.isPending} className="btn-primary">
            {mutation.isPending ? 'Creating...' : 'Create Order'}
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

export function AssignCourierSection() {
  const { user } = useUser();
  const form = useForm<AssignCourierBody>({
    defaultValues: { callerId: '', orderID: '', courierID: '' },
  });

  const mutation = useMutation({
    mutationFn: (values: AssignCourierBody) => api.assignCourier({
      ...values,
      callerId: user?.ID || ''
    }),
  });

  return (
    <SectionCard
      title="Assign Courier"
      subtitle="Assign a courier to an existing order"
    >
      <form
        className="space-y-5"
        onSubmit={form.handleSubmit((values) => mutation.mutate(values))}
      >
        {/* Caller ID Inferred */}

        <label className="block space-y-2">
          <span className="text-sm font-semibold text-slate-700">
            Order ID <span className="text-red-500">*</span>
          </span>
          <input
            {...form.register('orderID', { required: 'Order ID is required' })}
            className="input-field"
            placeholder="e.g. ORD001"
          />
          {form.formState.errors.orderID && (
            <p className="text-xs text-red-600">{form.formState.errors.orderID.message}</p>
          )}
        </label>
        <label className="block space-y-2">
          <span className="text-sm font-semibold text-slate-700">
            Courier ID <span className="text-red-500">*</span>
          </span>
          <input
            {...form.register('courierID', { required: 'Courier ID is required' })}
            className="input-field"
            placeholder="e.g. courier"
          />
          {form.formState.errors.courierID && (
            <p className="text-xs text-red-600">{form.formState.errors.courierID.message}</p>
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
            {mutation.isPending ? 'Assigning...' : 'Assign Courier'}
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

export function ConfirmDeliverySection() {
  const { user } = useUser();
  const form = useForm<ConfirmDeliveryBody>({
    defaultValues: { callerId: '', orderID: '', status: 'Delivered' },
  });

  const mutation = useMutation({
    mutationFn: (values: ConfirmDeliveryBody) => api.confirmDelivery({
      ...values,
      callerId: user?.ID || ''
    }),
  });

  return (
    <SectionCard
      title="Confirm Delivery"
      subtitle="Update order delivery status"
    >
      <form
        className="space-y-5"
        onSubmit={form.handleSubmit((values) => mutation.mutate(values))}
      >
        {/* Caller ID Inferred */}

        <label className="block space-y-2">
          <span className="text-sm font-semibold text-slate-700">
            Order ID <span className="text-red-500">*</span>
          </span>
          <input
            {...form.register('orderID', { required: 'Order ID is required' })}
            className="input-field"
            placeholder="e.g. ORD001"
          />
          {form.formState.errors.orderID && (
            <p className="text-xs text-red-600">{form.formState.errors.orderID.message}</p>
          )}
        </label>

        <label className="block space-y-2">
          <span className="text-sm font-semibold text-slate-700">
            Status <span className="text-red-500">*</span>
          </span>
          <select
            {...form.register('status', { required: 'Status is required' })}
            className="input-field"
          >
            <option value="Delivered">Delivered</option>
            <option value="Cancelled">Cancelled</option>
          </select>
          {form.formState.errors.status && (
            <p className="text-xs text-red-600">{form.formState.errors.status.message}</p>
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
            {mutation.isPending ? 'Updating...' : 'Confirm Delivery'}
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

export function GetAllOrdersSection() {
  const { user } = useUser();

  const mutation = useMutation({
    mutationFn: () => api.getAllOrders(user?.ID || ''),
  });

  return (
    <SectionCard
      title="Get All Orders"
      subtitle="Retrieve all orders visible to you"
    >
      <div className="space-y-5">
        <p className="text-sm text-gray-500">
          Click below to fetch orders visible to your role ({user?.Role}).
        </p>

        <div className="flex justify-end">
          <button
            onClick={() => mutation.mutate()}
            disabled={mutation.isPending}
            className="btn-primary"
          >
            {mutation.isPending ? 'Fetching...' : 'Fetch Orders'}
          </button>
        </div>
      </div>
      <ResultBlock
        data={mutation.isSuccess ? (mutation.data as Order[]) : undefined}
        error={mutation.isError ? getErrorMessage(mutation.error) : undefined}
      />
    </SectionCard>
  );
}

export function GetOrderSection() {
  const { user } = useUser();
  const form = useForm<GetOrderForm>({
    defaultValues: { callerId: '', orderID: '' },
  });
  const mutation = useMutation({
    mutationFn: (values: GetOrderForm) => api.getOrder(user?.ID || '', values.orderID),
  });

  return (
    <SectionCard title="Get Order" subtitle="Retrieve a specific order by ID">
      <form
        className="space-y-5"
        onSubmit={form.handleSubmit((values) => mutation.mutate(values))}
      >
        <label className="block space-y-2">
          <span className="text-sm font-semibold text-slate-700">
            Order ID <span className="text-red-500">*</span>
          </span>
          <input
            {...form.register('orderID', { required: 'Order ID is required' })}
            className="input-field"
            placeholder="e.g. ORD001"
          />
          {form.formState.errors.orderID && (
            <p className="text-xs text-red-600">{form.formState.errors.orderID.message}</p>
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
            {mutation.isPending ? 'Fetching...' : 'Get Order'}
          </button>
        </div>
      </form>
      <ResultBlock
        data={mutation.isSuccess ? (mutation.data as Order) : undefined}
        error={mutation.isError ? getErrorMessage(mutation.error) : undefined}
      />
    </SectionCard>
  );
}
