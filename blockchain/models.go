package main

import "github.com/hyperledger/fabric-contract-api-go/contractapi"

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
	OrderID     string `json:"OrderID"`
	ProductID   string `json:"ProductID"`
	ProductName string `json:"ProductName"` // Added to show product name in lists
	Quantity    int    `json:"Quantity"`
	Buyer       string `json:"Buyer"`
	Seller      string `json:"Seller"`
	Status      string `json:"Status"`
	Courier     string `json:"Courier"` // Assigned courier ID
}
