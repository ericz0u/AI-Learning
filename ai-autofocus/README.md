# Distance-based AI autofocus

`DistanceBasedAiAF.ipynb` (2024-06-29, Colab)

## Idea
I do a lot of photography, so I wanted to see if AI could make autofocus better. Have a model guess the size of something, then work out how far it is from the camera using the focal length. I tried it with birds:

1. Classify the bird species with a Hugging Face model (from there, map species/sex to a rough size).
2. Use YOLO (darknet) to draw a bounding box and measure the bird's diagonal size in the image. Diagonal because bird length is beak to tail, and birds usually sit with their body on a diagonal.
3. Distance = `(real_size_mm * focal_length_mm) / apparent_size_mm`.

I haven't tested it against real measured distances yet, but it gives reasonable numbers on the images I had. Might test it against [Learning to Autofocus (CVPR 2020)](https://openaccess.thecvf.com/content_CVPR_2020/papers/Herrmann_Learning_to_Autofocus_CVPR_2020_paper.pdf).

## Thoughts
- Use this to grab focus close to the target, then PDAF or CBAF to get it crisp. Keep that AF from moving too far from the initial point, with a button that redoes the distancing / lock-on.
- It doesn't work with flying birds, since wingspans are so long. A fix could be fine-tuning YOLO to draw a line along the bird's body (a few hundred hand-labelled images would do). That would also remove the bounding box math: just compare the line's length to one side of the image.
- Possible rig: phone on a camera with an external cinema AF motor.
- Follow-up (2024-07-02/03): looked at RT-DETR vs. DETR from Hugging Face for real-time bird tracking. RT-DETR seemed slightly faster locally; both were slow on a Mac.
