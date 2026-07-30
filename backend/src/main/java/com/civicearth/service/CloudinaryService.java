package com.civicearth.service;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Map;

@Service
@Slf4j
public class CloudinaryService {

    @Autowired
    private Cloudinary cloudinary;

    public String uploadFile(MultipartFile file) throws IOException {
        if (file == null || file.isEmpty()) {
            return null;
        }
        // Determine file type (image, video, raw)
        String resourceType = "auto";
        String contentType = file.getContentType();
        if (contentType != null) {
            if (contentType.startsWith("video")) {
                resourceType = "video";
            } else if (contentType.startsWith("image")) {
                resourceType = "image";
            } else if (contentType.equals("application/pdf")) {
                resourceType = "raw";
            }
        }

        Map<?, ?> params = ObjectUtils.asMap(
                "folder", "civicearth",
                "resource_type", resourceType
        );

        Map<?, ?> uploadResult = cloudinary.uploader().upload(file.getBytes(), params);
        return (String) uploadResult.get("secure_url");
    }

    public String uploadPdf(byte[] pdfBytes, String filename) throws IOException {
        Map<?, ?> params = ObjectUtils.asMap(
                "folder", "civicearth/reports",
                "resource_type", "raw",
                "public_id", filename + ".pdf"
        );
        Map<?, ?> uploadResult = cloudinary.uploader().upload(pdfBytes, params);
        return (String) uploadResult.get("secure_url");
    }
}
