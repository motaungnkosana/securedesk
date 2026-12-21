
package com.securedesk.auth.dto;

import java.util.List;
import java.util.UUID;

public class LoginResponse {

    private UUID id;
    private String email;
    private String firstName;
    private String lastName;
    private List<String> roles;

    public LoginResponse() {
    }

    public LoginResponse(
            UUID id,
            String email,
            String firstName,
            String lastName,
            List<String> roles) {

        this.id = id;
        this.email = email;
        this.firstName = firstName;
        this.lastName = lastName;
        this.roles = roles;
    }

    public UUID getId() {
        return id;
    }

    public String getEmail() {
        return email;
    }

    public String getFirstName() {
        return firstName;
    }

    public String getLastName() {
        return lastName;
    }

    public List<String> getRoles() {
        return roles;
    }
}
