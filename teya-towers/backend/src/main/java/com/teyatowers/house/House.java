package com.teyatowers.house;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity @Table(name = "houses")
public class House {
    @Id @Column(name = "house_code", nullable = false, length = 8)
    private String houseCode;
    @Column(name = "floor_label", nullable = false, length = 80)
    private String floorLabel;
    @Column(name = "position_label")
    private String positionLabel;
    protected House() {}
    public String getHouseCode() { return houseCode; }
    public String getFloorLabel() { return floorLabel; }
    public String getPositionLabel() { return positionLabel; }
}
