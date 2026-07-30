package com.civicearth.dto;

import com.civicearth.model.ComplaintStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.util.List;

@Data
public class AuthorityResponseRequest {
    @NotNull
    private ComplaintStatus statusUpdate;

    @NotBlank
    private String response;

    private List<String> mediaUrls;

    private List<String> documentUrls;
}
