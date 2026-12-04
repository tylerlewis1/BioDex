import express from 'express';
import {db} from '../../db/connector.js';
import verifyToken from '../../middleware/auth.js';
const router = express.Router();
let lastDay = null;
let lastId = null;
//get list of species sorted by common name
router.post('/', verifyToken, async (req, res) => {
    let {limit, offset} = req.body;
    if(limit > 100){
        return res.send({error: "Max limit of 100"}).status(400);
    }
    if(limit == null){
        limit = 10;
    } 
    if(offset == null){
        offset = 0;
    }
    const searchQuery = `
        SELECT s.species_id, s.common_name, s.scientific_name, s.info, b.name, s.animal_type
        FROM public.species s JOIN public.biome b
            ON s.biome = b.biome_id
        ORDER BY common_name ASC
        LIMIT $1 OFFSET $2
        `;
    try{
        const search = await db.query(searchQuery, [limit, offset]);
        let data = [];
        for(var i = 0; i < search.rowCount; i++){
            console.log(search.rows[i]);
            data.push(search.rows[i]);
        }
        res.status(200).json(data);
    }catch(error){
        console.error(error);
        res.status(500).send({error: "Server error"});
    }
});

//get list of species by biome sorted by common name
router.post('/biome', verifyToken, async (req, res) => {
    const {limit, offset, biome_id} = req.body;
    if(biome_id == null){
        return res.send({error: "biome_id is required"}).status(400);
    }
    if(limit > 100){
        return res.send({error: "Max limit of 100"}).status(400);
    }
    if(limit == null){
        limit = 10;
    } 
    if(offset == null){
        offset = 0;
    }
    const searchQuery = `
        SELECT s.species_id, s.common_name, s.scientific_name, s.info, b.name
        FROM public.species s JOIN public.biome b
            ON s.biome = b.biome_id
        WHERE s.biome = $3
        ORDER BY common_name ASC
        LIMIT $1 OFFSET $2
        `;
    try{
        const search = await db.query(searchQuery, [limit, offset, biome_id]);
        let data = [];
        for(var i = 0; i < search.rowCount; i++){
            data.push({
                "species_id": search.rows[i].species_id,
                "common_name": search.rows[i].common_name,
                "scientific_name": search.rows[i].scientific_name,
                "info": search.rows[i].info,
                "biome": search.rows[i].name
            });
        }
        res.status(200).json(data);
    }catch(error){
        console.error(error);
        res.status(500).send({error: "Server error"});
    }
});
router.get("/funfact", verifyToken, async(req, res) => {
    const day = new Date().getDate();
    let searchQuery;
    if(day != lastDay || lastId == null){
        lastDay = day;
        searchQuery = `
            SELECT s.species_id, s.common_name, s.scientific_name, s.info, t.animal_type_id, t.type_name
            FROM public.species s JOIN public.animal_type t
                ON s.animal_type = t.animal_type_id
            WHERE LENGTH(array_to_string(s.info, ' ')) > 80
            ORDER BY RANDOM()
            LIMIT 1
        `;
        const search = await db.query(searchQuery, []);
        lastId = search.rows[0].species_id;
        if(search.rowCount < 0) return res.send(500).json({error: "Server error"});
        return res.status(200).json(search.rows[0]);
    } else {
        searchQuery = `
            SELECT s.species_id, s.common_name, s.scientific_name, s.info, t.animal_type_id, t.type_name
            FROM public.species s JOIN public.animal_type t
                ON s.animal_type = t.animal_type_id
            WHERE s.species_id = $1
            LIMIT 1
        `;
        const search = await db.query(searchQuery, [lastId]);
        if(search.rowCount < 0) return res.send(500).json({error: "Server error"});
        return res.status(200).json(search.rows[0]);
    }
});
export default router;