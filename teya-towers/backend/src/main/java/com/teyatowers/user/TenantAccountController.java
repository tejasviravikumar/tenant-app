package com.teyatowers.user;

import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController @RequestMapping("/api/v1/admin/tenants") @PreAuthorize("hasRole('ADMIN')")
public class TenantAccountController {
    private final TenantAccountService service;
    public TenantAccountController(TenantAccountService service){this.service=service;}
    @GetMapping public List<TenantAccountDtos.TenantAccount> list(){return service.list();}
    @PostMapping @ResponseStatus(HttpStatus.CREATED) public TenantAccountDtos.InitialCredentials create(@Valid @RequestBody TenantAccountDtos.CreateTenantRequest r){return service.create(r);}
    @PatchMapping("/{id}") public TenantAccountDtos.TenantAccount update(@PathVariable String id,@Valid @RequestBody TenantAccountDtos.UpdateTenantRequest r){return service.update(id,r);}
    @PostMapping("/{id}/temporary-credentials") public TenantAccountDtos.InitialCredentials reset(@PathVariable String id){return service.reset(id);}
    @DeleteMapping("/{id}") @ResponseStatus(HttpStatus.NO_CONTENT) public void delete(@PathVariable String id){service.delete(id);}
}
