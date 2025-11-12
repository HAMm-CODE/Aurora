package org.project.smartroadweatherdashboard.model.fmi;

import java.util.List;

import jakarta.xml.bind.annotation.XmlRootElement;
import jakarta.xml.bind.annotation.XmlAccessorType;
import jakarta.xml.bind.annotation.XmlAccessType;
import jakarta.xml.bind.annotation.XmlElement;

@XmlRootElement(name = "wfs:FeatureCollection")
@XmlAccessorType(XmlAccessType.FIELD)
public class FmiFeatureCollection {
    @XmlElement(name = "wfs:member")
    private List<FmiMember> members;
}
