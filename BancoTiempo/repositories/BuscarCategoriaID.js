export default function BucarCategoriaID(id_categoria) {
    const db = connectDB();
    return db.getAsync(`
        SELECT *
        FROM categorias
        WHERE id_categoria = ?
    `, [id_categoria]);
}