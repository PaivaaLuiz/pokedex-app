// src/utils/api.js
import axios from 'axios';

const BASE_URL = 'https://pokeapi.co/api/v2';

export const getPokemonList = async (limit = 2000, offset = 0) => {
  const response = await axios.get(`${BASE_URL}/pokemon?limit=${limit}&offset=${offset}`);
  return response.data.results.map((p) => {
    const id = p.url.split('/').filter(Boolean).pop();
    return {
      id,
      name: p.name,
      url: p.url,
      image: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`,
    };
  });
};

export const getPokemonDetails = async (url) => {
  const response = await axios.get(url);
  return response.data;
};
