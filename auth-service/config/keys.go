package config

import (
	"crypto/rsa"
	"log"
	"os"

	"github.com/golang-jwt/jwt/v5"
)

var (
	PrivateKey *rsa.PrivateKey
	PublicKey  *rsa.PublicKey
)

func LoadKeys() {
	privatePath := os.Getenv("JWT_PRIVATE_KEY_PATH")
	if privatePath == "" {
		privatePath = "/keys/private.pem"
	}
	publicPath := os.Getenv("JWT_PUBLIC_KEY_PATH")
	if publicPath == "" {
		publicPath = "/keys/public.pem"
	}

	privBytes, err := os.ReadFile(privatePath)
	if err != nil {
		log.Fatalf("Failed to read private key: %v", err)
	}
	PrivateKey, err = jwt.ParseRSAPrivateKeyFromPEM(privBytes)
	if err != nil {
		log.Fatalf("Failed to parse private key: %v", err)
	}

	pubBytes, err := os.ReadFile(publicPath)
	if err != nil {
		log.Fatalf("Failed to read public key: %v", err)
	}
	PublicKey, err = jwt.ParseRSAPublicKeyFromPEM(pubBytes)
	if err != nil {
		log.Fatalf("Failed to parse public key: %v", err)
	}

	log.Println("RSA keys loaded successfully")
}
