package com.civicearth.util;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;

public class AadhaarHasher {
    private static final String PEPPER = "CivicEarthAadhaarSaltPepper2026";

    public static String hash(String aadhaarNumber) {
        if (aadhaarNumber == null || aadhaarNumber.trim().isEmpty()) {
            return null;
        }
        // Normalize Aadhaar: remove spaces and hyphens
        String cleanAadhaar = aadhaarNumber.replaceAll("[^0-9]", "");
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            String dataToHash = cleanAadhaar + PEPPER;
            byte[] hashBytes = digest.digest(dataToHash.getBytes(StandardCharsets.UTF_8));
            
            // Convert to hex string
            StringBuilder hexString = new StringBuilder();
            for (byte b : hashBytes) {
                String hex = Integer.toHexString(0xff & b);
                if (hex.length() == 1) {
                    hexString.append('0');
                }
                hexString.append(hex);
            }
            return hexString.toString();
        } catch (NoSuchAlgorithmException e) {
            throw new RuntimeException("SHA-256 hashing algorithm not available", e);
        }
    }
}
