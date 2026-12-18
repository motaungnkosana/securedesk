package com.securedesk.category.repository;

import com.securedesk.category.entity.TicketCategory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface TicketCategoryRepository extends JpaRepository<TicketCategory, UUID> {

    boolean existsByNameIgnoreCase(String name);
}