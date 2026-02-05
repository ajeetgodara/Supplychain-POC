package main

import "fmt"

// Check buyer-seller pair based on roles
func validPair(buyerRole, sellerRole string) bool {
	switch buyerRole {
	case "wholesaler":
		return sellerRole == "manufacturer"
	case "retailer":
		return sellerRole == "wholesaler"
	case "buyer":
		return sellerRole == "retailer"
	default:
		return false
	}
}

func getPrefixByRole(role string) (string, error) {
	if role == "manufacturer" {
		return "M", nil
	} else if role == "wholesaler" {
		return "W", nil
	} else if role == "retailer" {
		return "R", nil
	} else if role == "buyer" {
		return "B", nil
	} else if role == "courier" {
		return "C", nil
	}
	return "", fmt.Errorf("invalid role: %s", role)
}
