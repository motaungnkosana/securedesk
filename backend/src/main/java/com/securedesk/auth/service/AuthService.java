
package com.securedesk.auth.service;

import com.securedesk.auth.dto.LoginRequest;
import com.securedesk.auth.dto.LoginResponse;
import com.securedesk.user.entity.User;
import com.securedesk.user.repository.UserRepository;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final UserRepository userRepository;

    public AuthService(
            AuthenticationManager authenticationManager,
            UserRepository userRepository) {

        this.authenticationManager = authenticationManager;
        this.userRepository = userRepository;
    }

    public Authentication authenticate(LoginRequest request) {

        return authenticationManager.authenticate(
            new UsernamePasswordAuthenticationToken(
                request.getEmail(),
                request.getPassword()
            )
        );
    }

    public LoginResponse getLoginResponse(Authentication authentication) {

        User user = userRepository
                .findByEmailIgnoreCase(authentication.getName())
                .orElseThrow(() ->
                    new IllegalStateException("Authenticated user not found")
                );

        List<String> roles = user.getRoles()
                .stream()
                .map(role -> role.getCode())
                .toList();

        return new LoginResponse(
                user.getId(),
                user.getEmail(),
                user.getFirstName(),
                user.getLastName(),
                roles
        );
    }
}
