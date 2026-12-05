package com.teyatowers.storage;

import com.teyatowers.common.ApiException;
import java.util.Locale;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;

@Component
public class ImageUploadValidator {
    public record ImageFile(byte[] bytes, String contentType, String extension) {}

    public ImageFile validate(MultipartFile file, long maxBytes) {
        if (file == null || file.isEmpty()) throw new ApiException(org.springframework.http.HttpStatus.BAD_REQUEST, "IMAGE_REQUIRED", "Select an image file.");
        if (file.getSize() > maxBytes) throw new ApiException(org.springframework.http.HttpStatus.PAYLOAD_TOO_LARGE, "IMAGE_TOO_LARGE", "The image exceeds the upload size limit.");
        String type = file.getContentType() == null ? "" : file.getContentType().toLowerCase(Locale.ROOT).split(";")[0].trim();
        if (!type.equals(MediaType.IMAGE_PNG_VALUE) && !type.equals(MediaType.IMAGE_JPEG_VALUE) && !type.equals("image/webp")) {
            throw new ApiException(org.springframework.http.HttpStatus.UNSUPPORTED_MEDIA_TYPE, "UNSUPPORTED_IMAGE", "Upload a PNG, JPEG, or WebP image.");
        }
        try {
            byte[] bytes = file.getBytes();
            if (!signatureMatches(type, bytes)) throw new ApiException(org.springframework.http.HttpStatus.UNSUPPORTED_MEDIA_TYPE, "INVALID_IMAGE", "The uploaded file content does not match its image type.");
            String extension = type.equals(MediaType.IMAGE_PNG_VALUE) ? "png" : type.equals(MediaType.IMAGE_JPEG_VALUE) ? "jpg" : "webp";
            return new ImageFile(bytes, type, extension);
        } catch (ApiException exception) {
            throw exception;
        } catch (Exception exception) {
            throw new ApiException(org.springframework.http.HttpStatus.BAD_REQUEST, "IMAGE_READ_FAILED", "The image could not be read.");
        }
    }

    private boolean signatureMatches(String type, byte[] bytes) {
        if (type.equals(MediaType.IMAGE_PNG_VALUE)) {
            return bytes.length >= 8 && (bytes[0] & 0xff) == 0x89 && bytes[1] == 'P' && bytes[2] == 'N' && bytes[3] == 'G';
        }
        if (type.equals(MediaType.IMAGE_JPEG_VALUE)) {
            return bytes.length >= 3 && (bytes[0] & 0xff) == 0xff && (bytes[1] & 0xff) == 0xd8 && (bytes[2] & 0xff) == 0xff;
        }
        return bytes.length >= 12 && bytes[0] == 'R' && bytes[1] == 'I' && bytes[2] == 'F' && bytes[3] == 'F'
                && bytes[8] == 'W' && bytes[9] == 'E' && bytes[10] == 'B' && bytes[11] == 'P';
    }
}
