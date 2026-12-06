package com.teyatowers.moveout;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public final class MoveOutRequestDtos {
    private MoveOutRequestDtos() {}

    public record CreateRequest(@NotNull LocalDate requestedDate, @Size(max = 1800) String reason) {}
    public record RequestView(String id, String requestedDate, String reason, String status, String createdAt) {
        static RequestView from(MoveOutRequest request) {
            return new RequestView(request.getId(), request.getRequestedDate(), request.getReason(),
                    request.getStatus(), request.getCreatedAt());
        }
    }
}
