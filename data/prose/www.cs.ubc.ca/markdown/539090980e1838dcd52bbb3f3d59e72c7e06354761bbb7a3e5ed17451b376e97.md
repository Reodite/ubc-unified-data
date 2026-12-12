Third edition of [Artificial Intelligence: foundations of computational agents](http://artint.info/), Cambridge University Press, 2023 is now available \(including [the full text](https://artint.info/3e/html/ArtInt3e.html)\)\.

### 13\.5\.5 Meta\-interpreter to Build Proof Trees

To implement the ***how*** command of [Section](https://www.cs.ubc.ca/~poole/aibook/html1e/ArtInt_115.html) [5\.3\.3\.1](https://www.cs.ubc.ca/~poole/aibook/html1e/ArtInt_115.html), the interpreter maintains a representation of the proof tree for a derived answer\. Our meta\-interpreter can be extended to build a proof tree\. Figure [13\.13](https://www.cs.ubc.ca/~poole/aibook/html1e/ArtInt_327.html#metaproof) gives a meta\-interpreter that implements built\-in predicates and builds a representation of a proof tree\. This proof tree can be traversed to implement **how** questions\.

---

% *hprove\(G,T\)* is *true* if base\-level body *G* is a logical consequence of the base\-level knowledge base, and *T* is a representation of the proof tree for the corresponding proof\.

*hprove\(true,true\)\.*  
*hprove\(\(A&amp;B\),\(L&amp;R\)\)←*  
     *hprove\(A,L\)∧*  
     *hprove\(B,R\)*\.  
*hprove\(H,if\(H,built\_in\)\)←*  
     *built\_in\(H\)∧*  
     *call\(H\)\.*  
*hprove\(H,if\(H,T\)\)←*  
     *\(H⇐B\)∧*  
     *hprove\(B,T\)\.*

Figure 13\.13: A meta\-interpreter that builds a proof tree

---

**Example 13\.25:** Consider the base\-level clauses for the [wiring domain](https://www.cs.ubc.ca/~poole/aibook/html1e/ArtInt_282.html#powerl-ex2) and the base\-level query ***ask** lit\(L\)*\. There is one answer, namely *L\=l\[subscript: 2\]*\. The meta\-level query ***ask** hprove\(lit\(L\),T\)* returns the answer *L\=l\[subscript: 2\]* and the tree

- **Row 1**

  - **Cell 1 (colspan 1):**
  
    (empty)
  
  - **Cell 2 (colspan 1):**
  
    (empty)
  
  - **Cell 3 (colspan 1):**
  
    (empty)
  
  - **Cell 4 (colspan 1):**
  
    (empty)
  
  - **Cell 5 (colspan 1):**
  
    (empty)
  
  - **Cell 6 (colspan 1):**
  
    (empty)
  
  - **Cell 7 (colspan 1):**
  
    (empty)
  
  - **Cell 8 (colspan 1):**
  
    (empty)
  
  - **Cell 9 (colspan 1):**
  
    (empty)
  
  - **Cell 10 (colspan 99):**
  
    (empty)

- **Row 2**

  - **Cell 1 (colspan 99):**
  
    *T\=if\(lit\(l\[subscript: 2\]\),*

- **Row 3**

  - **Cell 1 (colspan 1):**
  
    (empty)
  
  - **Cell 2 (colspan 1):**
  
    (empty)
  
  - **Cell 3 (colspan 99):**
  
    *if\(light\(l\[subscript: 2\]\),true\)&amp;*

- **Row 4**

  - **Cell 1 (colspan 1):**
  
    (empty)
  
  - **Cell 2 (colspan 1):**
  
    (empty)
  
  - **Cell 3 (colspan 99):**
  
    *if\(ok\(l\[subscript: 2\]\),true\)&amp;*

- **Row 5**

  - **Cell 1 (colspan 1):**
  
    (empty)
  
  - **Cell 2 (colspan 1):**
  
    (empty)
  
  - **Cell 3 (colspan 99):**
  
    *if\(live\(l\[subscript: 2\]\),*

- **Row 6**

  - **Cell 1 (colspan 1):**
  
    (empty)
  
  - **Cell 2 (colspan 1):**
  
    (empty)
  
  - **Cell 3 (colspan 1):**
  
    (empty)
  
  - **Cell 4 (colspan 99):**
  
    *if\(connected\_to\(l\[subscript: 2\],w\[subscript: 4\]\),true\)&amp;*

- **Row 7**

  - **Cell 1 (colspan 1):**
  
    (empty)
  
  - **Cell 2 (colspan 1):**
  
    (empty)
  
  - **Cell 3 (colspan 1):**
  
    (empty)
  
  - **Cell 4 (colspan 99):**
  
    *if\(live\(w\[subscript: 4\]\),*

- **Row 8**

  - **Cell 1 (colspan 1):**
  
    (empty)
  
  - **Cell 2 (colspan 1):**
  
    (empty)
  
  - **Cell 3 (colspan 1):**
  
    (empty)
  
  - **Cell 4 (colspan 1):**
  
    (empty)
  
  - **Cell 5 (colspan 99):**
  
    *if\(connected\_to\(w\[subscript: 4\],w\[subscript: 3\]\),*

- **Row 9**

  - **Cell 1 (colspan 1):**
  
    (empty)
  
  - **Cell 2 (colspan 1):**
  
    (empty)
  
  - **Cell 3 (colspan 1):**
  
    (empty)
  
  - **Cell 4 (colspan 1):**
  
    (empty)
  
  - **Cell 5 (colspan 1):**
  
    (empty)
  
  - **Cell 6 (colspan 99):**
  
    *if\(up\(s\[subscript: 3\]\),true\)\)&amp;*

- **Row 10**

  - **Cell 1 (colspan 1):**
  
    (empty)
  
  - **Cell 2 (colspan 1):**
  
    (empty)
  
  - **Cell 3 (colspan 1):**
  
    (empty)
  
  - **Cell 4 (colspan 1):**
  
    (empty)
  
  - **Cell 5 (colspan 99):**
  
    *if\(live\(w\[subscript: 3\]\),*

- **Row 11**

  - **Cell 1 (colspan 1):**
  
    (empty)
  
  - **Cell 2 (colspan 1):**
  
    (empty)
  
  - **Cell 3 (colspan 1):**
  
    (empty)
  
  - **Cell 4 (colspan 1):**
  
    (empty)
  
  - **Cell 5 (colspan 1):**
  
    (empty)
  
  - **Cell 6 (colspan 99):**
  
    *if\(connected\_to\(w\[subscript: 3\],w\[subscript: 5\]\),*

- **Row 12**

  - **Cell 1 (colspan 1):**
  
    (empty)
  
  - **Cell 2 (colspan 1):**
  
    (empty)
  
  - **Cell 3 (colspan 1):**
  
    (empty)
  
  - **Cell 4 (colspan 1):**
  
    (empty)
  
  - **Cell 5 (colspan 1):**
  
    (empty)
  
  - **Cell 6 (colspan 1):**
  
    (empty)
  
  - **Cell 7 (colspan 99):**
  
    *if\(ok\(cb\[subscript: 1\]\),true\)\)&amp;*

- **Row 13**

  - **Cell 1 (colspan 1):**
  
    (empty)
  
  - **Cell 2 (colspan 1):**
  
    (empty)
  
  - **Cell 3 (colspan 1):**
  
    (empty)
  
  - **Cell 4 (colspan 1):**
  
    (empty)
  
  - **Cell 5 (colspan 1):**
  
    (empty)
  
  - **Cell 6 (colspan 99):**
  
    *if\(live\(w\[subscript: 5\]\),*

- **Row 14**

  - **Cell 1 (colspan 1):**
  
    (empty)
  
  - **Cell 2 (colspan 1):**
  
    (empty)
  
  - **Cell 3 (colspan 1):**
  
    (empty)
  
  - **Cell 4 (colspan 1):**
  
    (empty)
  
  - **Cell 5 (colspan 1):**
  
    (empty)
  
  - **Cell 6 (colspan 1):**
  
    (empty)
  
  - **Cell 7 (colspan 99):**
  
    *if\(connected\_to\(w\[subscript: 5\],outside\),true\)&amp;*

- **Row 15**

  - **Cell 1 (colspan 1):**
  
    (empty)
  
  - **Cell 2 (colspan 1):**
  
    (empty)
  
  - **Cell 3 (colspan 1):**
  
    (empty)
  
  - **Cell 4 (colspan 1):**
  
    (empty)
  
  - **Cell 5 (colspan 1):**
  
    (empty)
  
  - **Cell 6 (colspan 1):**
  
    (empty)
  
  - **Cell 7 (colspan 99):**
  
    *if\(live\(outside\),true\)\)\)\)\)\)\.*

Although this tree can be understood if properly formatted, it requires a skilled user to understand it\. The **how** questions of [Section](https://www.cs.ubc.ca/~poole/aibook/html1e/ArtInt_115.html) [5\.3\.3\.1](https://www.cs.ubc.ca/~poole/aibook/html1e/ArtInt_115.html) traverse this tree\. The user only has to see clauses, not this tree\. See [Exercise](https://www.cs.ubc.ca/~poole/aibook/html1e/ArtInt_332.html#implement-how-ex) [13\.12](https://www.cs.ubc.ca/~poole/aibook/html1e/ArtInt_332.html#implement-how-ex)\.