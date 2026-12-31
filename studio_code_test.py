"""Offline regression for fixed educational examples exported by studio-test.mjs.

No server requests, models from storage or externally supplied text enter this test.
"""
import ast
import json
import subprocess
from pathlib import Path
import numpy as np

fixtures=json.loads(subprocess.check_output(["node","studio-test.mjs","--snippets"],
                                           cwd=Path(__file__).parent/"frontend"))
for test in fixtures:
    ns={"print": lambda result: np.testing.assert_allclose(
        np.array(result),test["expected"],atol=.08 if test["lang"]=="Torx" else 2e-6)}
    tree=ast.parse(test["code"])
    exec(compile(tree,"<fixed "+test["lang"]+" example>","exec"),ns)
print(len(fixtures),"fixed code examples agreed with the mathematical model")
