
package com.securedesk.auth.controller;

import com.securedesk.auth.dto.LoginRequest;
import com.securedesk.auth.dto.LoginResponse;
import com.securedesk.auth.service.AuthService;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.*;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.web.authentication.session.SessionAuthenticationStrategy;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    private final SessionAuthenticationStrategy sessionAuthenticationStrategy;
    
    public AuthController(
            AuthService authService,
            SessionAuthenticationStrategy sessionAuthenticationStrategy) {

        this.authService = authService;
        this.sessionAuthenticationStrategy = sessionAuthenticationStrategy;
    }

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(
            @Valid @RequestBody LoginRequest request,
            HttpServletRequest httpRequest,
            HttpServletResponse httpResponse) {

        Authentication authentication = authService.authenticate(request);

        SecurityContext context =
                SecurityContextHolder.createEmptyContext();

        context.setAuthentication(authentication);

        SecurityContextHolder.setContext(context);

        HttpSession session = httpRequest.getSession(true);

        sessionAuthenticationStrategy.onAuthentication(
            authentication,
            httpRequest,
            httpResponse
        );

        session.setAttribute(
            HttpSessionSecurityContextRepository.SPRING_SECURITY_CONTEXT_KEY,
            context
        );

        LoginResponse response =
                authService.getLoginResponse(authentication);

        return ResponseEntity.ok(response);
    }
    

	@GetMapping("/me")
	public ResponseEntity<LoginResponse> getCurrentUser(
	        Authentication authentication) {
	
	    LoginResponse response =
	            authService.getLoginResponse(authentication);
	
	    return ResponseEntity.ok(response);
	}

    /**
     * Forces Spring Security to generate and deliver the XSRF-TOKEN cookie.
     * React (or any SPA) must GET this endpoint before the first login so
     * that the cookie is present and can be echoed back as X-XSRF-TOKEN.
     */
    @GetMapping("/csrf")
    public ResponseEntity<Void> csrf(HttpServletRequest request) {
        // Touching the attribute causes Spring to write the cookie.
        request.getAttribute(CsrfToken.class.getName());
        return ResponseEntity.noContent().build();
    }

}
