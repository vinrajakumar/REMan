import re

with open("reman-web/src/pages/ProjectDetails.jsx", "r") as f:
    text = f.read()

text = text.replace('{f.name}</span>', '{f.name || f.filename}</span>')

# Replace the specific onClick for all 5 docs
import re

docs = [('clientDocs', 'setClientDocs'), ('siteDocs', 'setSiteDocs'), ('scopeDocs', 'setScopeDocs'), ('scheduleDocs', 'setScheduleDocs'), ('budgetDocs', 'setBudgetDocs')]

for doc, setdoc in docs:
    pattern = r"onClick\{\(e\) => \{ e\.stopPropagation\(\); " + setdoc + r"\(" + doc + r"\.filter\(\(\_, idx\) => idx \!\=\= i\)\); \}\}"
    replacement = f"onClick={{(e) => handleDeleteAtt(e, f, {doc}, {setdoc})}}"
    text = re.sub(pattern, replacement, text)

with open("reman-web/src/pages/ProjectDetails.jsx", "w") as f:
    f.write(text)
