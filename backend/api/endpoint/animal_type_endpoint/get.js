import express from 'express';
import {db} from '../../db/connector.js';
import verifyToken from '../../middleware/auth.js';
const router = express.Router();
//get list animal types and cover images
router.get('/list', verifyToken, async (req, res) => {
    const animalTypeListQuery = `
        SELECT a.type_name, animal_type_id, count(*)
        FROM public.animal_type a JOIN public.species s ON s.animal_type = a.animal_type_id
        GROUP BY a.animal_type_id, a.type_name
    `;
    try{
        const search = await db.query(animalTypeListQuery);
        const data = [];
        for(var i = 0; i < search.rowCount; i++){
            data.push({
                animal_type_id: search.rows[i].animal_type_id,
                type_name: search.rows[i].type_name,
                count: search.rows[i].count
            })
        }
        res.status(200).json(data);
    }catch(error){
        console.error(error);
        res.status(500).send({error: "Server error"});
    }
});

router.post('/get-species', verifyToken, async (req, res) => {
    const typeId = req.body.type_id;
    const limit = (req.body.limit > 100) ? 100 : req.body.limit;
    const offset = req.body.offset || 0;
    const search = (req.body.search_value ?? "").trim();

    if (typeId < 1 || typeId > 16) {
        return res.status(400).json({ error: "type_id not found" });
    }

    const query = `
        SELECT species_id, common_name, scientific_name
        FROM public.species s
        WHERE s.animal_type = $1
          AND ($4 = '' OR s.common_name ILIKE $5 OR s.scientific_name ILIKE $5)
        ORDER BY s.common_name ASC NULLS LAST
        LIMIT $2 OFFSET $3
    `;

    try {
        const result = await db.query(query, [typeId, limit, offset, search, `%${search}%`]);
        return res.status(200).json(result.rows);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: "Server error" });
    }
});

export default router;