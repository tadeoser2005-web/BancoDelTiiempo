export default async function BuscarUsuarioId(id_usuario) {
    const db = await connectDB();
    const usuario = await db.getAsync(`
        SELECT u.id_usuario, u.nombre, u.correo, u.rol, u.nivel_educativo,
               ur.creditos, ua.puesto
        FROM usuario u
        WHERE u.id_usuario = ?
    `, [id_usuario]);
    return usuario;
}