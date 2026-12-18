# Optional: independent review by a second model

Use it on medium and high risk changes, after the first review fixes. Open a second terminal in the same folder, start a different vendor's coding agent, and give it this prompt, at a time when nothing else is running the tests:

```
Review this branch against {{BASE_BRANCH}} with docs/REVIEW.md. Write your findings to independent-review.md in this branch's folder in docs/changes/, and don't change anything else. Skip style.
```

Back in your main session:

```
Fix the Important findings in this branch's independent-review.md, in docs/changes/. Run {{CHECK_COMMAND}} when you're done. Leave the commits to me.
```

```
git add .
git commit -m "Deploy: independent review"
```
