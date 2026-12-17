package com.securedesk.role.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.securedesk.role.entity.Role;

public interface RoleRepository extends JpaRepository<Role,String> {
	
	

}
