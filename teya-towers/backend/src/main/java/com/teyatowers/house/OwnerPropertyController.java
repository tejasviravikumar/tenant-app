package com.teyatowers.house;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/owner/property")
@PreAuthorize("hasRole('OWNER')")
public class OwnerPropertyController {
    private final OwnerPropertyService property;

    public OwnerPropertyController(OwnerPropertyService property) {
        this.property = property;
    }

    @GetMapping
    public OwnerPropertyDtos.Property getProperty() {
        return property.property();
    }

    @PostMapping("/tenants/{tenantId}/approval")
    @ResponseStatus(HttpStatus.OK)
    public OwnerPropertyDtos.Property approveTenant(@PathVariable String tenantId,
                                                    @Valid @RequestBody OwnerPropertyDtos.ApprovalRequest request) {
        return property.approveTenant(tenantId, request);
    }

    @PatchMapping("/houses/{houseCode}/rent")
    public OwnerPropertyDtos.Property updateRent(@PathVariable String houseCode,
                                                 @Valid @RequestBody OwnerPropertyDtos.RentUpdateRequest request) {
        return property.updateRent(houseCode, request);
    }
}
