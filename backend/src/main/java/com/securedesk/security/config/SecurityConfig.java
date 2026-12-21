
package com.securedesk.security.config;

import com.securedesk.security.service.CustomUserDetailsService;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.csrf.CookieCsrfTokenRepository;
import org.springframework.security.web.csrf.CsrfTokenRequestAttributeHandler;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import org.springframework.security.web.authentication.session.ChangeSessionIdAuthenticationStrategy;
import org.springframework.security.web.authentication.session.SessionAuthenticationStrategy;
import java.util.List;
@Configuration
@EnableMethodSecurity
public class SecurityConfig {

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public DaoAuthenticationProvider authenticationProvider(
            CustomUserDetailsService userDetailsService,
            PasswordEncoder passwordEncoder) {

        DaoAuthenticationProvider provider =
                new DaoAuthenticationProvider(userDetailsService);

        provider.setPasswordEncoder(passwordEncoder);

        return provider;
    }

    @Bean
    public AuthenticationManager authenticationManager(
            AuthenticationConfiguration configuration) throws Exception {

        return configuration.getAuthenticationManager();
    }
	
	
	@Bean
	public SecurityFilterChain securityFilterChain(HttpSecurity http)
	        throws Exception {
	
	    http
	    	.cors(Customizer.withDefaults())

			.csrf(csrf -> csrf
			    .csrfTokenRepository(
			        CookieCsrfTokenRepository.withHttpOnlyFalse()
			    )
			    .csrfTokenRequestHandler(
			        new CsrfTokenRequestAttributeHandler()
			    )
			)
			
	        .sessionManagement(session -> session
	            .sessionCreationPolicy(SessionCreationPolicy.IF_REQUIRED)
	        )
	        .authorizeHttpRequests(auth -> auth
	            .requestMatchers("/api/auth/**").permitAll()
	            .anyRequest().authenticated()
	        )
	        .logout(logout -> logout
	        	    .logoutUrl("/api/auth/logout")
	        	    .invalidateHttpSession(true)
	        	    .clearAuthentication(true)
	        	    .deleteCookies("JSESSIONID")
	        	    .logoutSuccessHandler((request, response, authentication) ->
	        	        response.setStatus(204)
	        	    )
	        	);
	    
	    return http.build();
	}
	

	@Bean
	public CorsConfigurationSource corsConfigurationSource() {
	
	    CorsConfiguration configuration = new CorsConfiguration();
	
	    configuration.setAllowedOrigins(
	        List.of("http://localhost:5173")
	    );
	
	    configuration.setAllowedMethods(
	        List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS")
	    );
	
	    configuration.setAllowedHeaders(
	        List.of("Content-Type", "X-XSRF-TOKEN")
	    );
	
	    configuration.setAllowCredentials(true);
	
	    UrlBasedCorsConfigurationSource source =
	            new UrlBasedCorsConfigurationSource();
	
	    source.registerCorsConfiguration("/**", configuration);
	
	    return source;
	}

	@Bean
	public SessionAuthenticationStrategy sessionAuthenticationStrategy() {
	    return new ChangeSessionIdAuthenticationStrategy();
	}

	

}
