
## Log

### 12/9/2026
Did more learning on different ways to do agents. Graphs/Loops/context folders. Working on context folder still at the moment, but I'm not really sure how to test the performance. 

### 12/7/2026
I've been seeing a lot of talk about using folder structures instead of making a bunch of individual agents, and it seems very promising. My impression is that its kind a less powerful, less technical version of graphs. I like that you could just send the folder structure to someone not familiar with agents and they can read it. Working on a POC in my weiss player project

### 12/3/2026
I wanted to look at ways to limit/block AI agents from accessing sites since that seems to be a big issue right now with agents/bots running around scraping websites or maliciously increasing costs. I looked into fingerprint and did a simple POC of it to learn

### 12/1/2026
Back at it testing making a LLM agent play weiss schwarz. I compared normal rag, pageindex, decision model based rag and also a brute force approach of putting everything in the prompt. The surprising thing for me was that just shoving the data for ~350 different cards into the prompt was both cheap and accurate. This kind of blew away my expectations of how it works with large context windows. I think for the project it might actually be viable to just have the agent's entire deck in the prompt, since it would only be ~20 different cards.  

### 7/03/2024
Did some more stuff with terraform, and then played around with some real time object detection models. I compared RT-DETR and a generic DETR model from huggingface. Running locally on my mac both were pretty slow, but the RT-DETR model did seem to be slightly faster. Next time I'll use python to time them and try running them on some hosted instances, would probably make it a lot faster.
### 7/02/2024
Followed a two hour video guide for terraform. A lot less intimidating than I thought it would be, it's just some simple code and commands. Hardest part is probably just figuring out which resources to provision in the first place.

Read a little about RT-DETR getting added to huggingface, might want to try that for my bird tracking thing.
### 6/29/2024
Started an AI autofocus experiment that uses detection to see bird species and uses their size to estimate distance.
