import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { api } from '../../api/client';
import { useUser } from '../../context/UserContext';
import type { CreateProductBody, Product } from '../../api/types';
import { SectionCard } from '../../components/SectionCard';
import { ResultBlock } from '../../components/ResultBlock';
import { getErrorMessage } from '../../lib/errors';
// import { ROLES } from '../../lib/constants';

// type ListProductsForm = { requesterId: string };


export function CreateProductSection() {
  const { user } = useUser();
  const form = useForm<CreateProductBody>({
    defaultValues: {
      creatorID: "",
      name: "",
      description: "",
      owner: "",
      status: "",
      quantity: 1,
    },
  });

  const mutation = useMutation({
    mutationFn: async (values: CreateProductBody) => {
      // Prepare clean payload
      const payload: CreateProductBody = {
        creatorID: user?.ID || "", // Inferred from Context
        name: values.name.trim(),
        description: values.description?.trim() || "",
        owner: user?.ID || "", // Inferred from Context
        status: values.status?.trim() || "",
        quantity: Number(values.quantity) || 1,
      };

      // Backend now generates productID automatically
      return api.createProduct(payload);
    },

    onSuccess: () => {
      form.reset({
        name: "",
        description: "",
        status: "",
        quantity: 1,
      });
    },
  });

  return (
    <SectionCard
      title="Create Product"
      subtitle="Create a new product in the supply chain ledger"
    >
      <form
        className="grid gap-5 md:grid-cols-2"
        onSubmit={form.handleSubmit((values) => mutation.mutate(values))}
      >
        {/* Creator ID and Owner are inferred from logged-in user */}

        <label className="space-y-2 md:col-span-2">
          <span className="text-sm font-semibold text-slate-700">
            Product Name <span className="text-red-500">*</span>
          </span>
          <input
            {...form.register("name", {
              required: "Product name is required",
              validate: (v) =>
                v.trim().length > 0 || "Product name cannot be empty",
            })}
            className="input-field"
            placeholder="e.g. Premium Widget"
          />
          {form.formState.errors.name && (
            <p className="text-xs text-red-600">
              {form.formState.errors.name.message}
            </p>
          )}
        </label>

        <label className="space-y-2 md:col-span-2">
          <span className="text-sm font-semibold text-slate-700">
            Description
          </span>
          <textarea
            {...form.register("description")}
            className="input-field min-h-[100px] resize-y"
            placeholder="Optional product description"
          />
        </label>

        {/* Removed Owner ID Input */}

        <label className="space-y-2">
          <span className="text-sm font-semibold text-slate-700">Status</span>
          <input
            {...form.register("status")}
            className="input-field"
            placeholder="e.g. in-production"
          />
        </label>

        <label className="space-y-2">
          <span className="text-sm font-semibold text-slate-700">
            Quantity <span className="text-red-500">*</span>
          </span>
          <input
            type="number"
            {...form.register("quantity", {
              required: "Quantity is required",
              valueAsNumber: true,
              min: { value: 1, message: "Quantity must be at least 1" },
            })}
            className="input-field"
            placeholder="1"
            min="1"
          />
          {form.formState.errors.quantity && (
            <p className="text-xs text-red-600">
              {form.formState.errors.quantity.message}
            </p>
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
          <button
            type="submit"
            disabled={mutation.isPending}
            className="btn-primary"
          >
            {mutation.isPending ? "Creating..." : "Create Product"}
          </button>
        </div>
      </form>

      {/* Shows returned { status, id, message } */}
      <ResultBlock
        data={mutation.isSuccess ? mutation.data : undefined}
        error={
          mutation.isError ? getErrorMessage(mutation.error) : undefined
        }
      />
    </SectionCard>
  );
}


export function GetAllProductsSection() {
  const { user } = useUser();


  const mutation = useMutation({
    mutationFn: () => api.getAllProducts(user?.ID || ''),
  });

  return (
    <SectionCard
      title="Get All Products"
      subtitle="Retrieve all products visible to you"
    >
      <div className="space-y-5">
        <p className="text-sm text-gray-500">
          Click below to fetch products visible to your role ({user?.Role}).
        </p>

        <div className="flex justify-end">
          <button
            onClick={() => mutation.mutate()}
            disabled={mutation.isPending}
            className="btn-primary"
          >
            {mutation.isPending ? 'Fetching...' : 'Fetch Products'}
          </button>
        </div>
      </div>

      <ResultBlock
        data={mutation.isSuccess ? (mutation.data as Product[]) : undefined}
        error={mutation.isError ? getErrorMessage(mutation.error) : undefined}
      />
    </SectionCard>
  );
}

export function GetMyStockSection() {
  const { user } = useUser();


  const mutation = useMutation({
    mutationFn: () => api.getMyStock(user?.ID || ''),
  });

  return (
    <SectionCard
      title="Get My Stock"
      subtitle="Retrieve your inventory"
    >
      <div className="space-y-5">
        <p className="text-sm text-gray-500">
          Click below to fetch your current stock.
        </p>
        <div className="flex justify-end">
          <button
            onClick={() => mutation.mutate()}
            disabled={mutation.isPending}
            className="btn-primary"
          >
            {mutation.isPending ? 'Fetching...' : 'Fetch Stock'}
          </button>
        </div>
      </div>

      <ResultBlock
        data={mutation.isSuccess ? (mutation.data as Product[]) : undefined}
        error={mutation.isError ? getErrorMessage(mutation.error) : undefined}
      />
    </SectionCard>
  );
}

