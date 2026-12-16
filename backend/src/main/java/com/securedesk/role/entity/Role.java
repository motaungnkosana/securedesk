package com.securedesk.role.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "roles" )
public class Role {
    
    @Id
    @Column( name = "code", length = 20)
    private String code;

    @Column(nullable = false, length = 100)
    private String description;

    public Role() {

    }

    public String getCode() {
        return code;
    }

    public void setCode(String code){
        this.code = code;
    }
    
    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }
}
