# RAG method comparison (Weiss Schwarz cards)
`rag_comparison.ipynb` compares four retrieval-augmented generation approaches on the same card pool and the same questions, all using Claude (`claude-opus-5-5`) as the LLM:


**Takeaways**

- I went into this expecting plain RAG to be bad at least in singleshot because it can't answer any any general questions, like if I ask "which level 3 cards have over 9000 power and a green climax combo" just similarity search doesn't cut it at all 

- **Retrieval that uses the data's structure works.** GraphRAG, tree navigation and the router all scored about 0.9. They fail in different places: GraphRAG is cheap and fast but depends on extracting the right entities; tree navigation is most thorough but uses the most tokens and time; the router is cheapest of the three when it picks the right filter.


- As a goof I did brute force of stuffing every single card into the prompt as well, and that worked well. The caveat is that there is no way this works with any larger of a test set. **This is a good takeaway though for making an agent to play the game, I can stuff all ~20 or so cards of the deck into the prompt and it will work? **
  
- **Q08 (cards that search the deck for a 《Fleet Girl》) was hard for everyone.** It needs careful reading of every Kancolle ability and telling "search your deck" from "look at the top 4 cards".



| Method | |
| --- | --- |
| Vector RAG | One embedding per card (`BAAI/bge-small-en-v1.5`, local), top-10 cosine similarity |
| GraphRAG | Knowledge graph of cards, series, traits, colors, levels, keywords, triggers and card-to-card references (climax combos etc.). The LLM extracts the question's entities, and the cards connected to them become the context |
| Vectorless reasoning RAG | Cards arranged as a table-of-contents tree (series > type > level). The LLM navigates it with `open_node` / `read_cards` tools, with no search or embeddings |
| Decision-based RAG | A router picks a retrieval action (attribute filter, name lookup, semantic search, graph relations, or none), then checks if the context was enough and decides again if not |
| Baseline | Every card in the prompt (long context, prompt-cached) |

**Data:** a subset of [CCondeluci/WeissSchwarz-ENG-DB](https://github.com/CCondeluci/WeissSchwarz-ENG-DB): SPY x FAMILY (SPY/S106), Chainsaw Man (CSM/S96) and Kancolle 2nd Fleet (KC/S31), 357 cards. The notebook downloads the JSON into `data/` (gitignored).

**Questions:** 12 questions covering lookup, combos, multi-hop references, counting, superlatives, ability search, keyword search, a global "most referenced" question, and one with no answer. Ground truth is computed from the data, and an LLM judge grades each answer as correct / partial / incorrect.

## Running

```bash
python3.12 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
export ANTHROPIC_API_KEY=...
jupyter notebook rag_comparison.ipynb
```

Outputs go to `results/` (`results.csv` with every answer and trace, `summary.csv`, `by_question.csv`, `summary.png`).

## Results (Claude Haiku 5.5)

From the last run (`results/`). Accuracy counts correct as 1 and partial as 0.5, over 12 questions.

| Method | Accuracy | Correct / partial / wrong | Avg LLM calls | Avg input tokens | Avg seconds |
| --- | --- | --- | --- | --- | --- |
| Vector RAG | 0.25 | 2 / 2 / 8 | 1 | 2.3k | 2.6 |
| GraphRAG | 0.92 | 10 / 2 / 0 | 2 | 11.9k | 4.6 |
| Vectorless tree RAG | 0.92 | 11 / 0 / 1 | 5.2 | 30.4k | 11.0 |
| Decision-based RAG | 0.92 | 10 / 2 / 0 | 2.8 | 6.5k | 8.2 |
| Long context (all cards) | 0.96 | 11 / 1 / 0 | 1 | 92k (cached) | 5.4 |

![summary chart](results/summary.png)

