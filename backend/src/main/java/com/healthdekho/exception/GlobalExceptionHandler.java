package com.healthdekho.exception;

import org.springframework.dao.DataAccessException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;

/**
 * Global exception handler responsible for handling application
 * exceptions and returning consistent, meaningful HTTP error
 * responses to the frontend.
 *
 * Prevents internal application and database information
 * from being exposed to customers.
 */
@RestControllerAdvice
public class GlobalExceptionHandler {

    /**
     * Handles application-specific HTTP exceptions.
     */
    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<Map<String, String>> handleStatusException(
            ResponseStatusException exception) {

        String message = exception.getReason() == null
                ? "Request failed"
                : exception.getReason();

        return ResponseEntity
                .status(exception.getStatusCode())
                .body(Map.of("message", message));
    }

    /**
     * Handles request body validation failures.
     */
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, String>> handleValidationException(
            MethodArgumentNotValidException exception) {

        List<String> validationErrors =
                exception.getBindingResult()
                        .getFieldErrors()
                        .stream()
                        .map(error ->
                                error.getField()
                                        + ": "
                                        + error.getDefaultMessage())
                        .toList();

        String message = validationErrors.isEmpty()
                ? "Request validation failed"
                : String.join("; ", validationErrors);

        return ResponseEntity
                .badRequest()
                .body(Map.of("message", message));
    }

    /**
     * Handles database constraint violations, including
     * duplicate registrations and duplicate transactions.
     */
    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<Map<String, String>> handleDatabaseConflict(
            DataIntegrityViolationException exception) {

        return ResponseEntity
                .status(HttpStatus.CONFLICT)
                .body(Map.of(
                        "message",
                        "Database constraint violation "
                                + "or duplicate registration"
                ));
    }

    /**
     * Handles database access failures without exposing
     * internal database information to the customer.
     */
    @ExceptionHandler(DataAccessException.class)
    public ResponseEntity<Map<String, String>> handleDatabaseException(
            DataAccessException exception) {

        return ResponseEntity
                .status(HttpStatus.SERVICE_UNAVAILABLE)
                .body(Map.of(
                        "message",
                        "Database operation failed"
                ));
    }
}