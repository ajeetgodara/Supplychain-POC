package main

import (
	"encoding/json"
	"fmt"

	"github.com/hyperledger/fabric-contract-api-go/contractapi"
)

type SmartContract struct {
	contractapi.Contract
}

type User struct {
	ID   string `json:"ID"`
	Name string `json:"Name"`
	Role string `json:"Role"`
}

type Product struct {
	ID          string `json:"ID"`
	Name        string `json:"Name"`
	Description string `json:"Description"`
	Owner       string `json:"Owner"`
	Status      string `json:"Status"`
	Quantity    int    `json:"Quantity"`
}

type Order struct {
	OrderID   string `json:"OrderID"`
	ProductID string `json:"ProductID"`
	Quantity  int    `json:"Quantity"`
	Buyer     string `json:"Buyer"`
	Seller    string `json:"Seller"`
	Status    string `json:"Status"`
	Courier   string `json:"Courier"` // Assigned courier ID
}

// Get user by ID
func (s *SmartContract) GetUser(ctx contractapi.TransactionContextInterface, id string) (*User, error) {
	userJSON, err := ctx.GetStub().GetState("user_" + id)
	if err != nil {
		return nil, err
	}
	if userJSON == nil {
		return nil, fmt.Errorf("User %s does not exist", id)
	}
	var user User
	if err := json.Unmarshal(userJSON, &user); err != nil {
		return nil, err
	}
	return &user, nil
}

// Check buyer-seller pair based on roles
func validPair(buyerRole, sellerRole string) bool {
	switch buyerRole {
	case "wholeseller":
		return sellerRole == "manufacturer"
	case "retailer":
		return sellerRole == "wholeseller"
	case "buyer":
		return sellerRole == "retailer"
	default:
		return false
	}
}

func (s *SmartContract) RegisterUser(ctx contractapi.TransactionContextInterface, name, role string) (string, error) {

	// Counter for user IDs
	counterbytes, err := ctx.GetStub().GetState("userCounter")
	if err != nil {
		return "", err

	}
	var counter int
	if counterbytes == nil {
		counter = 1
	} else {
		_ = json.Unmarshal(counterbytes, &counter)
		counter++
	}
	newCounterBytes, _ := json.Marshal(counter)
	_ = ctx.GetStub().PutState("userCounter", newCounterBytes)

	id := fmt.Sprintf("U%d", counter)

	exists, err := ctx.GetStub().GetState("user_" + id)
	if err != nil {
		return "", err
	}
	if exists != nil {
		return "", fmt.Errorf("User %s already exists", id)
	}

	user := User{
		ID:   id,
		Name: name,
		Role: role,
	}
	userJSON, err := json.Marshal(user)
	if err != nil {
		return "", err
	}
	err = ctx.GetStub().PutState("user_"+id, userJSON)
	if err != nil {
		return "", err
	}
	return id, nil
}

func (s *SmartContract) CreateProduct(ctx contractapi.TransactionContextInterface, creatorID, productID, name, description, status string, quantity int) (string, error) {
	creator, err := s.GetUser(ctx, creatorID)
	if err != nil {
		return "", err
	}
	if creator.Role != "manufacturer" {
		return "", fmt.Errorf("Only manufacturers can create products")
	}

	existing, err := ctx.GetStub().GetState("product_" + productID + "_owner_" + creatorID)
	if err != nil {
		return "", err
	}
	if existing != nil {
		return "", fmt.Errorf("Product %s already exists", productID)
	}

	product := Product{
		ID:          productID,
		Name:        name,
		Description: description,
		Owner:       creatorID,
		Status:      status,
		Quantity:    quantity,
	}
	productJSON, _ := json.Marshal(product)
	err = ctx.GetStub().PutState("product_"+productID+"_owner_"+creatorID, productJSON)
	if err != nil {
		return "", err
	}
	return productID, nil
}

// Get all products visible to requester based on role
func (s *SmartContract) GetAllProducts(ctx contractapi.TransactionContextInterface, requesterID string) ([]*Product, error) {
	requester, err := s.GetUser(ctx, requesterID)
	if err != nil {
		return nil, fmt.Errorf("failed to get requester: %v", err)
	}

	iterator, err := ctx.GetStub().GetStateByRange("product_", "product_~")
	if err != nil {
		return nil, fmt.Errorf("failed to get product range: %v", err)
	}
	defer iterator.Close()

	var products []*Product
	for iterator.HasNext() {
		kv, err := iterator.Next()
		if err != nil {
			return nil, fmt.Errorf("failed to iterate products: %v", err)
		}

		var p Product
		if err := json.Unmarshal(kv.Value, &p); err != nil {
			return nil, fmt.Errorf("failed to unmarshal product: %v", err)
		}

		ownerUser, err := s.GetUser(ctx, p.Owner)
		if err != nil {
			return nil, fmt.Errorf("failed to get owner %s: %v", p.Owner, err)
		}

		if requester.Role == "manufacturer" && p.Owner == requester.ID {
			products = append(products, &p)
		} else if requester.Role == "wholeseller" && ownerUser.Role == "manufacturer" {
			products = append(products, &p)
		} else if requester.Role == "retailer" && ownerUser.Role == "wholeseller" {
			products = append(products, &p)
		} else if requester.Role == "buyer" && ownerUser.Role == "retailer" {
			products = append(products, &p)
		}
	}

	return products, nil
}

// Buyer creates an order only for themselves
// On Create Order, order status changes to "Ordered"
func (s *SmartContract) CreateOrder(ctx contractapi.TransactionContextInterface, orderID, callerID, productID string, sellerID string, quantity int) (string, error) {
	buyer, err := s.GetUser(ctx, callerID)
	if err != nil {
		return "", err
	}

	// if caller.ID != buyerID {
	//     return "", fmt.Errorf("Caller must be the buyer to create an order")
	// }

	// buyer := caller
	seller, err := s.GetUser(ctx, sellerID)
	if err != nil {
		return "", err
	}

	if !validPair(buyer.Role, seller.Role) {
		return "", fmt.Errorf("Invalid Buyer-Seller role pair")
	}

	sellerProductKey := "product_" + productID + "_owner_" + sellerID
	productBytes, _ := ctx.GetStub().GetState(sellerProductKey)
	if productBytes == nil {
		return "", fmt.Errorf("Product %s does not exist", productID)
	}

	var product Product
	_ = json.Unmarshal(productBytes, &product)
	if product.Owner != seller.ID {
		return "", fmt.Errorf("Seller %s does not own the product %s", seller.ID, productID)
	}

	// Reduce stock from seller
	if product.Quantity < quantity {
		return "", fmt.Errorf("Insufficient stock in seller inventory")
	}
	product.Quantity -= quantity
	updatedProductBytes, _ := json.Marshal(product)
	_ = ctx.GetStub().PutState(sellerProductKey, updatedProductBytes)

	// Set order status as "Ordered"
	order := Order{
		OrderID:   orderID,
		ProductID: productID,
		Quantity:  quantity,
		Buyer:     callerID,
		Seller:    sellerID,
		Status:    "Ordered",
	}
	orderBytes, _ := json.Marshal(order)
	err = ctx.GetStub().PutState("order_"+orderID, orderBytes)
	if err != nil {
		return "", err
	}
	return orderID, nil
}

// AssignCourier: Seller assigns courier to the order
// On Assign Courier, order status changes to "Shipped"
func (s *SmartContract) AssignCourier(ctx contractapi.TransactionContextInterface, callerID, orderID, courierID string) error {

	orderBytes, _ := ctx.GetStub().GetState("order_" + orderID)
	if orderBytes == nil {
		return fmt.Errorf("Order %s does not exist", orderID)
	}

	var order Order
	_ = json.Unmarshal(orderBytes, &order)
	if order.Seller != callerID {
		return fmt.Errorf("Only seller can assign courier")
	}

	if order.Courier != "" {
		return fmt.Errorf("Courier %s already assigned to order %s", order.Courier, orderID)
	}

	courier, err := s.GetUser(ctx, courierID)
	if err != nil {
		return fmt.Errorf("failed to get courier: %v", err)
	}
	if courier.Role != "courier" {
		return fmt.Errorf("User %s is not a registered courier", courierID)
	}

	order.Courier = courierID
	order.Status = "Shipped"
	updatedBytes, _ := json.Marshal(order)
	return ctx.GetStub().PutState("order_"+orderID, updatedBytes)
}

// ConfirmDelivery: Courier confirms delivery or cancellation
func (s *SmartContract) ConfirmDelivery(ctx contractapi.TransactionContextInterface, callerID, orderID, status string) error {
	orderBytes, _ := ctx.GetStub().GetState("order_" + orderID)
	if orderBytes == nil {
		return fmt.Errorf("Order %s does not exist", orderID)
	}

	var order Order
	_ = json.Unmarshal(orderBytes, &order)

	if order.Courier != callerID {
		return fmt.Errorf("Only assigned courier can confirm delivery")
	}

	if order.Status != "Shipped" {
		return fmt.Errorf("Order not in Shipped status")
	}

	if status != "Delivered" && status != "Cancelled" {
		return fmt.Errorf("Invalid status, must be 'Delivered' or 'Cancelled'")
	}

	order.Status = status

	// stock transfer based on delivery result
	sellerProductKey := "product_" + order.ProductID + "_owner_" + order.Seller
	productBytes, _ := ctx.GetStub().GetState(sellerProductKey)
	if productBytes == nil {
		return fmt.Errorf("Product %s does not exist", order.ProductID)
	}
	var product Product
	_ = json.Unmarshal(productBytes, &product)

	if status == "Delivered" {
		// Add product to buyer's ledger
		buyerProductKey := "product_" + order.ProductID + "_owner_" + order.Buyer
		existingBuyerProd, _ := ctx.GetStub().GetState(buyerProductKey)
		if existingBuyerProd != nil {
			var existing Product
			_ = json.Unmarshal(existingBuyerProd, &existing)
			existing.Quantity += order.Quantity
			updatedBytes, _ := json.Marshal(existing)
			_ = ctx.GetStub().PutState(buyerProductKey, updatedBytes)
		} else {
			newProduct := Product{
				ID:          product.ID,
				Name:        product.Name,
				Description: product.Description,
				Owner:       order.Buyer,
				Status:      product.Status,
				Quantity:    order.Quantity,
			}
			newBytes, _ := json.Marshal(newProduct)
			_ = ctx.GetStub().PutState(buyerProductKey, newBytes)
		}
	} else if status == "Cancelled" {
		// Return stock to seller
		product.Quantity += order.Quantity
		updatedBytes, _ := json.Marshal(product)
		_ = ctx.GetStub().PutState(sellerProductKey, updatedBytes)
	}

	updatedOrderBytes, _ := json.Marshal(order)
	return ctx.GetStub().PutState("order_"+orderID, updatedOrderBytes)
}

func (s *SmartContract) GetAllOrders(ctx contractapi.TransactionContextInterface, callerID string) ([]*Order, error) {
	caller, _ := s.GetUser(ctx, callerID)

	resultIterator, _ := ctx.GetStub().GetStateByRange("order_", "order_~")
	defer resultIterator.Close()

	var orders []*Order
	for resultIterator.HasNext() {
		kv, _ := resultIterator.Next()
		var o Order
		_ = json.Unmarshal(kv.Value, &o)

		if o.Buyer == caller.ID || o.Seller == caller.ID || o.Courier == caller.ID {
			orders = append(orders, &o)
		}
	}
	return orders, nil
}

func (s *SmartContract) GetOrder(ctx contractapi.TransactionContextInterface, callerID, orderID string) (*Order, error) {
	orderBytes, _ := ctx.GetStub().GetState("order_" + orderID)
	if orderBytes == nil {
		return nil, fmt.Errorf("Order %s does not exist", orderID)
	}
	var o Order
	_ = json.Unmarshal(orderBytes, &o)

	if o.Buyer != callerID && o.Seller != callerID && o.Courier != callerID {
		return nil, fmt.Errorf("Access denied")
	}
	return &o, nil
}

func (s *SmartContract) GetMyStock(ctx contractapi.TransactionContextInterface, callerID string) ([]*Product, error) {

	caller, err := s.GetUser(ctx, callerID)
	if err != nil {
		return nil, fmt.Errorf("failed to get user: %v", err)
	}
	resultIterator, err := ctx.GetStub().GetStateByRange("product_", "product_~")
	if err != nil {
		return nil, fmt.Errorf("failed to get product range: %v", err)
	}

	defer resultIterator.Close()

	var products []*Product
	for resultIterator.HasNext() {
		kv, err := resultIterator.Next()
		if err != nil {
			return nil, fmt.Errorf("failed to iterate products: %v", err)
		}

		var p Product
		err = json.Unmarshal(kv.Value, &p)
		if err != nil {
			return nil, fmt.Errorf("failed to unmarshal product: %v", err)
		}

		if p.Owner == caller.ID {
			products = append(products, &p)
		}
	}
	if len(products) == 0 {
		return products, nil

	}

	return products, nil
}

func main() {
	chaincode, err := contractapi.NewChaincode(new(SmartContract))
	if err != nil {
		fmt.Printf("Error create supply chain chaincode: %s", err.Error())
		return
	}
	if err := chaincode.Start(); err != nil {
		fmt.Printf("Error starting supply chain chaincode: %s", err.Error())
	}
}
