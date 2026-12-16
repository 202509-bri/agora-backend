export const typeDefs = `#graphql
  type UserProfile {
    firstName: String!
    lastName: String
    phone: String
    matricula: String
    escuela: String
    especialidad: String
  }

  type Usuario {
    id: ID!
    username: String
    email: String!
    nombre: String!
    apellido: String
    correo: String!
    matricula: String
    escuela: String
    especialidad: String
    telefono: String
    role: String!
    rol: String
    isActive: Boolean!
    deletedAt: String
    profile: UserProfile
  }

  type Producto {
    id: ID!
    titulo: String!
    descripcion: String
    categoria: String!
    tipo: String!
    autor: String!
    autorId: String
    autorNombre: String
    autorMatricula: String
    autorCorreo: String
    autorTelefono: String
    estado: String
    apartadoPor: String
    apartadoPorNombre: String
    pinEntrega: String
    qrPayloadEntrega: String
    imagenUrl: String
    fecha_publicacion: String
  }

  type EvidenciaQR {
    id: ID!
    folio: String!
    tipo_evidencia: String!
    id_transaccion: String!
    id_usuario: String!
    fecha_creacion: String
  }

  type Calificacion {
    id: ID!
    id_usuario_calificado: String!
    id_usuario_calificador: String!
    id_transaccion: String!
    puntuacion: Int!
    comentario: String
  }

  type Mensaje {
    id: ID!
    id_remitente: String!
    id_destinatario: String!
    id_publicacion: String
    contenido: String!
    fecha_envio: String
  }

  type AuthPayload {
    token: String!
    user: Usuario!
    usuario: Usuario!
  }

  type Query {
    me: Usuario
    usuarios: [Usuario]
    productos: [Producto]
    evidenciasQR: [EvidenciaQR]
    calificaciones: [Calificacion]
    mensajes: [Mensaje]
  }

  type Mutation {
    register(
      username: String
      email: String!
      password: String!
      firstName: String!
      lastName: String
      phone: String
      matricula: String
      especialidad: String
    ): AuthPayload!

    login(email: String!, password: String!): AuthPayload!

    registrarUsuario(
      nombre: String!
      apellido: String
      correo: String!
      password: String!
      matricula: String
      especialidad: String
      telefono: String
    ): AuthPayload!

    loginUsuario(correo: String!, password: String!): AuthPayload!

    updateMyProfile(
      firstName: String
      lastName: String
      phone: String
      especialidad: String
    ): Usuario!

    adminSetUserRole(userId: ID!, role: String!): Usuario!
    adminSetUserActive(userId: ID!, isActive: Boolean!): Usuario!
    softDeleteMyAccount: Boolean!
    adminSoftDeleteUser(userId: ID!): Boolean!

    crearProducto(
      titulo: String!
      descripcion: String
      categoria: String!
      tipo: String!
      autor: String!
      autorId: String
      autorNombre: String
      autorMatricula: String
      autorCorreo: String
      autorTelefono: String
      imagenUrl: String
    ): Producto

    apartarProducto(
      productoId: ID!
      matriculaUsuario: String!
      nombreUsuario: String!
    ): Producto

    confirmarEntregaQR(
      productoId: ID!
      codigoIngresado: String!
    ): Producto

    cambiarEstadoProducto(productoId: ID!, estado: String!): Producto

    eliminarProducto(productoId: ID!): Boolean!

    crearEvidenciaQR(
      folio: String!
      tipo_evidencia: String!
      id_transaccion: String!
      id_usuario: String!
    ): EvidenciaQR

    crearCalificacion(
      id_usuario_calificado: String!
      id_usuario_calificador: String!
      id_transaccion: String!
      puntuacion: Int!
      comentario: String
    ): Calificacion

    enviarMensaje(
      id_remitente: String!
      id_destinatario: String!
      id_publicacion: String
      contenido: String!
    ): Mensaje
  }
`;