
package com.securedesk.user.service;

import com.securedesk.role.entity.Role;
import com.securedesk.role.repository.RoleRepository;
import com.securedesk.security.service.PasswordService;
import com.securedesk.user.dto.CreateUserRequest;
import com.securedesk.user.dto.UserResponse;
import com.securedesk.user.entity.User;
import com.securedesk.user.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Set;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordService passwordService;

    public UserService(
            UserRepository userRepository,
            RoleRepository roleRepository,
            PasswordService passwordService) {

        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.passwordService = passwordService;
    }

    @Transactional
    public UserResponse createUser(CreateUserRequest request) {

        String email = request.getEmail().trim();

        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new IllegalArgumentException(
                "An account with this email already exists"
            );
        }

        String roleCode = request.getRole().trim().toUpperCase();

        Role role = roleRepository.findById(roleCode)
                .orElseThrow(() -> new IllegalArgumentException(
                    "Invalid role: " + roleCode
                ));

        User user = new User();

        user.setEmail(email);
        user.setPasswordHash(
            passwordService.hashPassword(request.getPassword())
        );
        user.setFirstName(request.getFirstName().trim());
        user.setLastName(request.getLastName().trim());
        user.setEnabled(true);
        user.setRoles(Set.of(role));

        User savedUser = userRepository.save(user);

        return new UserResponse(
            savedUser.getId(),
            savedUser.getEmail(),
            savedUser.getFirstName(),
            savedUser.getLastName(),
            savedUser.isEnabled(),
            savedUser.getRoles().stream()
                .map(Role::getCode)
                .toList(),
            savedUser.getCreatedAt()
        );
    }
}
