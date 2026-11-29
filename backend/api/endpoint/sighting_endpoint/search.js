import express from 'express';
import {db} from '../../db/connector.js';
import verifyToken from '../../middleware/auth.js';
const router = express.Router();

router.post('/id', verifyToken, async (req, res) => {
    let {id} = req.body;
    if(!id){
        return res.status(404).json({error: "no id specified"});
    }
    const searchQuery = `
        SELECT s.sighting_id, s.time, s.location, u.username, s.species_id
        FROM public.sighting s JOIN public.users u
            ON s.created_by = u.id
        WHERE s.species_id = $1
        `;
    try{
        const search = await db.query(searchQuery, [id]);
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