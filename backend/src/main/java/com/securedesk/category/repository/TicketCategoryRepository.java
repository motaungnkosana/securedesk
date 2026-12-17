package com.securedesk.category.repository;

import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.securedesk.category.entity.TicketCategory;

public interface TicketCategoryRepository extends JpaRepository<TicketCategory,UUID> {

	boolean existByNameIgnoreCase(String name);
}
