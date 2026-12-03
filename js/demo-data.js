// Ejemplos ficticios compartidos por las vistas; no representan registros operativos.
(function (root) {
  const data = {
  "clients": [
    {
      "id": "c1",
      "name": "Municipalidad Ejemplo",
      "ruc": "20100000001"
    },
    {
      "id": "c2",
      "name": "Empresa Cliente Ejemplo",
      "ruc": "20100000002"
    }
  ],
  "suppliers": [
    {
      "id": "p1",
      "name": "Suministros Ejemplo",
      "ruc": "20100000003",
      "phone": "999 000 001",
      "address": "Dirección de demostración 101",
      "email": "contacto@suministros.example",
      "sector": "Materiales y suministros"
    },
    {
      "id": "p2",
      "name": "Equipos Ejemplo",
      "ruc": "20100000004",
      "phone": "999 000 002",
      "address": "Dirección de demostración 202",
      "email": "contacto@equipos.example",
      "sector": "Equipamiento"
    }
  ],
  "records": [
    {
      "id": "F001-0286",
      "detail": "Servicio de mantenimiento integral",
      "date": "2026-10-16",
      "type": "venta",
      "amount": 4800,
      "partyId": "c1",
      "entity": "Municipalidad Ejemplo",
      "ruc": "20100000001",
      "order": "OC-0018"
    },
    {
      "id": "FC01-0144",
      "detail": "Compra de suministros operativos",
      "date": "2026-10-15",
      "type": "compra",
      "amount": 1250,
      "partyId": "p1",
      "entity": "Suministros Ejemplo",
      "ruc": "20100000003",
      "order": ""
    },
    {
      "id": "F001-0285",
      "detail": "Soporte técnico empresarial",
      "date": "2026-10-14",
      "type": "venta",
      "amount": 3200,
      "partyId": "c1",
      "entity": "Municipalidad Ejemplo",
      "ruc": "20100000001",
      "order": ""
    },
    {
      "id": "F001-0284",
      "detail": "Instalación y configuración",
      "date": "2026-10-12",
      "type": "venta",
      "amount": 6500,
      "partyId": "c2",
      "entity": "Empresa Cliente Ejemplo",
      "ruc": "20100000002",
      "order": ""
    },
    {
      "id": "FC01-0143",
      "detail": "Equipamiento para servicios",
      "date": "2026-10-10",
      "type": "compra",
      "amount": 2800,
      "partyId": "p2",
      "entity": "Equipos Ejemplo",
      "ruc": "20100000004",
      "order": ""
    },
    {
      "id": "F001-0283",
      "detail": "Servicio de asistencia mensual",
      "date": "2026-10-08",
      "type": "venta",
      "amount": 2400,
      "partyId": "c2",
      "entity": "Empresa Cliente Ejemplo",
      "ruc": "20100000002",
      "order": ""
    },
    {
      "id": "FC01-0142",
      "detail": "Materiales de mantenimiento",
      "date": "2026-10-06",
      "type": "compra",
      "amount": 950,
      "partyId": "p1",
      "entity": "Suministros Ejemplo",
      "ruc": "20100000003",
      "order": ""
    },
    {
      "id": "F001-0282",
      "detail": "Servicio de diagnóstico",
      "date": "2026-10-03",
      "type": "venta",
      "amount": 1800,
      "partyId": "c2",
      "entity": "Empresa Cliente Ejemplo",
      "ruc": "20100000002",
      "order": ""
    },
    {
      "id": "F001-0281",
      "detail": "Implementación de servicios",
      "date": "2026-10-01",
      "type": "venta",
      "amount": 5600,
      "partyId": "c1",
      "entity": "Municipalidad Ejemplo",
      "ruc": "20100000001",
      "order": ""
    },
    {
      "id": "F001-0280",
      "detail": "Servicios de septiembre",
      "date": "2026-09-25",
      "type": "venta",
      "amount": 16800,
      "partyId": "c2",
      "entity": "Empresa Cliente Ejemplo",
      "ruc": "20100000002",
      "order": ""
    },
    {
      "id": "FC01-0141",
      "detail": "Compras de septiembre",
      "date": "2026-09-20",
      "type": "compra",
      "amount": 6200,
      "partyId": "p1",
      "entity": "Suministros Ejemplo",
      "ruc": "20100000003",
      "order": ""
    },
    {
      "id": "F001-0279",
      "detail": "Servicios de agosto",
      "date": "2026-08-25",
      "type": "venta",
      "amount": 14300,
      "partyId": "c2",
      "entity": "Empresa Cliente Ejemplo",
      "ruc": "20100000002",
      "order": ""
    },
    {
      "id": "FC01-0140",
      "detail": "Compras de agosto",
      "date": "2026-08-20",
      "type": "compra",
      "amount": 5400,
      "partyId": "p1",
      "entity": "Suministros Ejemplo",
      "ruc": "20100000003",
      "order": ""
    },
    {
      "id": "F001-0278",
      "detail": "Servicios de julio",
      "date": "2026-07-25",
      "type": "venta",
      "amount": 15700,
      "partyId": "c2",
      "entity": "Empresa Cliente Ejemplo",
      "ruc": "20100000002",
      "order": ""
    },
    {
      "id": "FC01-0139",
      "detail": "Compras de julio",
      "date": "2026-07-20",
      "type": "compra",
      "amount": 7300,
      "partyId": "p1",
      "entity": "Suministros Ejemplo",
      "ruc": "20100000003",
      "order": ""
    },
    {
      "id": "F001-0277",
      "detail": "Servicios de junio",
      "date": "2026-06-25",
      "type": "venta",
      "amount": 11500,
      "partyId": "c2",
      "entity": "Empresa Cliente Ejemplo",
      "ruc": "20100000002",
      "order": ""
    },
    {
      "id": "FC01-0138",
      "detail": "Compras de junio",
      "date": "2026-06-20",
      "type": "compra",
      "amount": 4800,
      "partyId": "p1",
      "entity": "Suministros Ejemplo",
      "ruc": "20100000003",
      "order": ""
    },
    {
      "id": "F001-0276",
      "detail": "Servicios de mayo",
      "date": "2026-05-25",
      "type": "venta",
      "amount": 13200,
      "partyId": "c2",
      "entity": "Empresa Cliente Ejemplo",
      "ruc": "20100000002",
      "order": ""
    },
    {
      "id": "FC01-0137",
      "detail": "Compras de mayo",
      "date": "2026-05-20",
      "type": "compra",
      "amount": 5100,
      "partyId": "p1",
      "entity": "Suministros Ejemplo",
      "ruc": "20100000003",
      "order": ""
    }
  ],
  "orders": [
    {
      "id": "OC-0018",
      "date": "2026-10-10",
      "clientId": "c1",
      "amount": 4800,
      "state": "Recibida · ejemplo",
      "evidence": "Documento entregado por el cliente (ejemplo)"
    },
    {
      "id": "OC-0019",
      "date": "2026-10-15",
      "clientId": "c2",
      "amount": 3200,
      "state": "Seguimiento · ejemplo",
      "evidence": "Consulta de seguimiento del personal (ejemplo)"
    }
  ],
  "quotes": [
    {
      "id": "COT-0024",
      "date": "2026-10-05",
      "clientId": "c1",
      "amount": 4800,
      "state": "Enviada · ejemplo",
      "evidence": "Envío de propuesta a la entidad (ejemplo)"
    },
    {
      "id": "COT-0025",
      "date": "2026-10-12",
      "clientId": "c2",
      "amount": 3200,
      "state": "Respuesta recibida · ejemplo",
      "evidence": "Comunicación del cliente registrada por el personal (ejemplo)"
    }
  ],
  "users": [
    {
      "name": "Administrador de ejemplo",
      "email": "admin@dazzle.example",
      "role": "Administrador del sistema",
      "state": "Activo · ejemplo"
    },
    {
      "name": "Administración de ejemplo",
      "email": "administracion@dazzle.example",
      "role": "Personal administrativo",
      "state": "Activo · ejemplo"
    },
    {
      "name": "Contador de ejemplo",
      "email": "contador@dazzle.example",
      "role": "Contador",
      "state": "Activo · ejemplo"
    },
    {
      "name": "Gerente de ejemplo",
      "email": "gerente@dazzle.example",
      "role": "Gerente",
      "state": "Inactivo · ejemplo"
    }
  ]
};
  if (typeof module !== "undefined" && module.exports) module.exports = data;
  else root.DazzleDemo = data;
})(globalThis);
