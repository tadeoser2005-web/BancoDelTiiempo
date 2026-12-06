export default function eliminarUsuario(id_usuario) {
const db = connectDB();
return db.runAsync(`
    DELETE FROM usuario
    WHERE id_usuario = ?
`, [id_usuario]);
}