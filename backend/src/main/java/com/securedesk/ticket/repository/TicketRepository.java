package com.securedesk.ticket.repository;

import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.securedesk.ticket.entity.Ticket;

public interface TicketRepository extends JpaRepository<Ticket, UUID> {

	List<Ticket> findByCreatedById(UUID userId);
	
	List<Ticket> findByAssignedToId(UUID userId);
	
}
