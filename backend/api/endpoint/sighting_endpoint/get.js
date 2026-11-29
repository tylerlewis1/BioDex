import express from 'express';
import {db} from '../../db/connector.js';
import verifyToken from '../../middleware/auth.js';
const router = express.Router();

router.post('/', verifyToken, async (req, res) => {
    let {limit, offset} = req.body;
    if(limit > 100){
        return res.status(400).send({error: "Max limit of 100"});
    }
    if(limit == null){
        limit = 10;
    } 
    if(offset == null){
        offset = 0;
    }
    const searchQuery = `
        SELECT s.sighting_id, s.time, s.location, u.username, s.species_id
        FROM public.sighting s JOIN public.users u
            ON s.created_by = u.id
        ORDER BY s.time ASC
        LIMIT $1 OFFSET $2
        `;
    try{
        const search = await db.query(searchQuery, [limit, offset]);
        let data = [];
        for(var i = 0; i < search.rowCount; i++){
            data.push(search.rows[i]);
        }
        res.status(200).json(data);
    }catch(error){
        console.error(error);
        res.status(500).send({error: "Server error"});
    }
});

export default router;