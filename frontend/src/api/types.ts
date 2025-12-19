export type RegisterUserBody = {
  // id: string;
  name: string;
  role: string;
};

export type CreateProductBody = {
  creatorID: string;
  // id: string;
  name: string;
  description?: string;
  owner: string;
  status?: string;
  quantity: number;
};


export type CreateOrderBody = {
  callerId: string;
  orderID: string;
  productID: string;
  quantity: number;
  buyer: string;
  seller: string;
};

export type AssignCourierBody = {
  callerId: string;
  orderID: string;
  courierID: string;
};

export type ConfirmDeliveryBody = {
  callerId: string;
  orderID: string;
  status: string;
};

export type ChainUser = {
  ID: string;
  Name: string;
  Role: string;
};

export type SuccessResponse = {
  status: string;
  message: string;
  id?: string;
  orderId?: string;
};
export type Product = Record<string, unknown>;
export type Order = Record<string, unknown>;

