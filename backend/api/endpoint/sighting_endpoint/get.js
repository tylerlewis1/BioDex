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
        SELECT s.sighting_id, s.created_by, s.time, s.location, u.username, s.species_id, i.image_key AS image, n.note_body AS note
        FROM public.sighting s JOIN public.users u
            ON s.created_by = u.id
        LEFT JOIN public.image i 
            ON s.image = i.image_id
        LEFT JOIN public.note n
            ON s.note = n.note_id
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
//get by user
router.get('/getbyuser', verifyToken, async (req, res) => {
    if(!req.user.userId) return res.status(404).send({error: "No user ID found"});
    const uid = req.user.userId;
    const searchQuery = `
        SELECT s.sighting_id, s.species_id, s.time, s.location, s.note, s.image, sp.common_name, sp.scientific_name, i.image_key
        FROM public.sighting s
        LEFT JOIN public.species sp ON s.species_id = sp.species_id
        LEFT JOIN public.image i ON s.image = i.image_id
        WHERE s.created_by = $1
        ORDER BY s.time DESC
        `;
    try{
        const search = await db.query(searchQuery, [uid]);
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