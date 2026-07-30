package com.civicearth.dto;

import com.civicearth.model.ReportType;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class ReportRequest {
    @NotNull
    private ReportType reportType;
}
