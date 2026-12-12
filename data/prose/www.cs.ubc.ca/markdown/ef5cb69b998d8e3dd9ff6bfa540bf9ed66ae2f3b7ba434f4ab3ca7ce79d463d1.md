[Skip navigation links](https://www.cs.ubc.ca/~tmm/courses/111-10/Assign3/doc/Beast.html#skip-navbar_top "Skip navigation links")

- **Row 1**

  - **Cell 1 (colspan 2):**
  
    |  |  |  |  |  |  |  |
    | --- | --- | --- | --- | --- | --- | --- |
    | [**Package**](https://www.cs.ubc.ca/~tmm/courses/111-10/Assign3/doc/package-summary.html) |  **Class** | [**Use**](https://www.cs.ubc.ca/~tmm/courses/111-10/Assign3/doc/class-use/Beast.html) | [**Tree**](https://www.cs.ubc.ca/~tmm/courses/111-10/Assign3/doc/package-tree.html) | [**Deprecated**](https://www.cs.ubc.ca/~tmm/courses/111-10/Assign3/doc/deprecated-list.html) | [**Index**](https://www.cs.ubc.ca/~tmm/courses/111-10/Assign3/doc/index-files/index-1.html) | [**Help**](https://www.cs.ubc.ca/~tmm/courses/111-10/Assign3/doc/help-doc.html) |
  
  - **Cell 2 (rowspan 3):**
  
    (empty)

- **Row 2**

  - **Cell 1:**
  
     [**PREV CLASS**](https://www.cs.ubc.ca/~tmm/courses/111-10/Assign3/doc/AllBeastsPack.html "class in &lt;Unnamed&gt;")   [**NEXT CLASS**](https://www.cs.ubc.ca/~tmm/courses/111-10/Assign3/doc/BeastInfo.html "class in &lt;Unnamed&gt;")
  
  - **Cell 2:**
  
    [**FRAMES**](https://www.cs.ubc.ca/~tmm/courses/111-10/Assign3/doc/index.html?Beast.html)    [**NO FRAMES**](https://www.cs.ubc.ca/~tmm/courses/111-10/Assign3/doc/Beast.html)

- **Row 3**

  - **Cell 1:**
  
    SUMMARY: NESTED \| [FIELD](https://www.cs.ubc.ca/~tmm/courses/111-10/Assign3/doc/Beast.html#field_summary) \| [CONSTR](https://www.cs.ubc.ca/~tmm/courses/111-10/Assign3/doc/Beast.html#constructor_summary) \| [METHOD](https://www.cs.ubc.ca/~tmm/courses/111-10/Assign3/doc/Beast.html#method_summary)
  
  - **Cell 2:**
  
    DETAIL: [FIELD](https://www.cs.ubc.ca/~tmm/courses/111-10/Assign3/doc/Beast.html#field_detail) \| [CONSTR](https://www.cs.ubc.ca/~tmm/courses/111-10/Assign3/doc/Beast.html#constructor_detail) \| [METHOD](https://www.cs.ubc.ca/~tmm/courses/111-10/Assign3/doc/Beast.html#method_detail)

---

## Class Beast

```
java.lang.Object
  extended by acm.graphics.GObject
      extended by acm.graphics.GTurtle
          extended by Beast
```

**All Implemented Interfaces:**

java\.lang\.Cloneable

---

```
public class Beastextends acm.graphics.GTurtle
```

A creature that lives in our simulated world\. Creatures have a physical presence in the world but are guided by their brains and their packs\.

**Author:**

CPSC 111 instructors

---

- **Row 1**

  - **Header cell 1 (colspan 2):**
  
    **Field Summary**

- **Row 2**

  - **Cell 1:**
  
    `static int`
  
  - **Cell 2:**
  
    `DEFAULT_SIZE`  
              Default size of a beast, in pixels\.

- **Row 3**

  - **Cell 1:**
  
    `static int`
  
  - **Cell 2:**
  
    `DEFAULT_SPEED`  
              Default distance to move in one step, in pixels\.

- **Row 4**

  - **Cell 1:**
  
    `static java.awt.Color`
  
  - **Cell 2:**
  
    `GROOVY_COLOR`  
              Color when 100% groovy at full intensity\.

- **Row 5**

  - **Cell 1:**
  
    `static java.awt.Color`
  
  - **Cell 2:**
  
    `UNGROOVY_COLOR`  
              Color when 100% ungroovy at full intensity\.

 

- **Row 1**

  - **Header cell 1 (colspan 2):**
  
    **Constructor Summary**

- **Row 2**

  - **Cell 1:**
  
    `Beast(IBeastBrain brain,       IPackFinder packFinder)`  
              Construct a new beast with the given brain and packFinder\.

- **Row 3**

  - **Cell 1:**
  
    `Beast(IBeastBrain brain,       IPackFinder packFinder,       double x,       double y,       BeastMood mood,       double speed)`  
              Create a new beast with the given data\.

 

- **Row 1**

  - **Header cell 1 (colspan 2):**
  
    **Method Summary**

- **Row 2**

  - **Cell 1:**
  
    ` void`
  
  - **Cell 2:**
  
    `drawTurtle(java.awt.Graphics g)`  
              New instructions on how to draw the beast\.

- **Row 3**

  - **Cell 1:**
  
    ` int`
  
  - **Cell 2:**
  
    `getAge()`  
              Fetch the beast's age

- **Row 4**

  - **Cell 1:**
  
    ` IBeastBrain`
  
  - **Cell 2:**
  
    `getBrain()`  
              Fetch the beast's current brain\.

- **Row 5**

  - **Cell 1:**
  
    ` BeastInfo`
  
  - **Cell 2:**
  
    `getInfo()`  
              Fetch the beast's current info\.

- **Row 6**

  - **Cell 1:**
  
    ` BeastMood`
  
  - **Cell 2:**
  
    `getMood()`  
              Fetch the beast's current mood\.

- **Row 7**

  - **Cell 1:**
  
    ` IPackFinder`
  
  - **Cell 2:**
  
    `getPackFinder()`  
              Fetch the beast's current pack finder\.

- **Row 8**

  - **Cell 1:**
  
    ` void`
  
  - **Cell 2:**
  
    `setBrain(IBeastBrain brain)`  
              Set the beast's current brain\.

- **Row 9**

  - **Cell 1:**
  
    ` void`
  
  - **Cell 2:**
  
    `setMood(BeastMood mood)`  
              Set the beast's current mood\.

- **Row 10**

  - **Cell 1:**
  
    ` void`
  
  - **Cell 2:**
  
    `setPackFinder(IPackFinder packFinder)`  
              Set the beast's current pack finder\.

- **Row 11**

  - **Cell 1:**
  
    ` void`
  
  - **Cell 2:**
  
    `update()`  
              Update this beast to its next step\.

 

| **Methods inherited from class acm\.graphics\.GTurtle** |
| --- |
| `contains, erasePath, forward, forward, getBounds, getDirection, getSpeed, getTurtleSize, hideTurtle, isPenDown, isTurtleVisible, left, main, move, paint, penDown, penUp, right, setColor, setDirection, setLocation, setSize, setSpeed, showTurtle` |

 

| **Methods inherited from class acm\.graphics\.GObject** |
| --- |
| `addActionListener, addMouseListener, addMouseMotionListener, contains, fireActionEvent, fireActionEvent, getColor, getHeight, getLocation, getParent, getSize, getWidth, getX, getY, isVisible, movePolar, pause, removeActionListener, removeMouseListener, removeMouseMotionListener, sendBackward, sendForward, sendToBack, sendToFront, setLocation, setVisible, toString` |

 

| **Methods inherited from class java\.lang\.Object** |
| --- |
| `equals, getClass, hashCode, notify, notifyAll, wait, wait, wait` |

 

| **Field Detail** |
| --- |

### GROOVY\_COLOR

```
public static final java.awt.Color GROOVY_COLOR
```

Color when 100% groovy at full intensity\.

---

### UNGROOVY\_COLOR

```
public static final java.awt.Color UNGROOVY_COLOR
```

Color when 100% ungroovy at full intensity\.

---

### DEFAULT\_SPEED

```
public static final int DEFAULT_SPEED
```

Default distance to move in one step, in pixels\.

**See Also:**

[Constant Field Values](https://www.cs.ubc.ca/~tmm/courses/111-10/Assign3/doc/constant-values.html#Beast.DEFAULT_SPEED)

---

### DEFAULT\_SIZE

```
public static final int DEFAULT_SIZE
```

Default size of a beast, in pixels\.

**See Also:**

[Constant Field Values](https://www.cs.ubc.ca/~tmm/courses/111-10/Assign3/doc/constant-values.html#Beast.DEFAULT_SIZE)

| **Constructor Detail** |
| --- |

### Beast

```
public Beast(IBeastBrain brain,
             IPackFinder packFinder)
```

Construct a new beast with the given brain and packFinder\.

**Parameters:**

`brain` \- a non\-null brain to use for the beast

`packFinder` \- a non\-null packFinder to use for the beast

---

### Beast

```
public Beast(IBeastBrain brain,
             IPackFinder packFinder,
             double x,
             double y,
             BeastMood mood,
             double speed)
```

Create a new beast with the given data\.

**Parameters:**

`brain` \- the beast's brain \(non\-null\)

`packFinder` \- the beast's pack finder \(non\-null\)

`x` \- the beast's starting x position

`y` \- the beast's starting x position

`mood` \- the beast's mood \(may be null for a default mood\)

`speed` \- the beast's speed

| **Method Detail** |
| --- |

### getPackFinder

```
public IPackFinder getPackFinder()
```

Fetch the beast's current pack finder\.

**Returns:**

the current pack finder

---

### setPackFinder

```
public void setPackFinder(IPackFinder packFinder)
```

Set the beast's current pack finder\.

**Parameters:**

`packFinder` \- the new pack finder \(non\-null\)

---

### getInfo

```
public BeastInfo getInfo()
```

Fetch the beast's current info\. The info fully describes the beast's state without allowing changes to that state\.

**Returns:**

the beast's current info

---

### getAge

```
public int getAge()
```

Fetch the beast's age

**Returns:**

the beast's age in number of steps taken

---

### getBrain

```
public IBeastBrain getBrain()
```

Fetch the beast's current brain\.

**Returns:**

the beast's current brain

---

### setBrain

```
public void setBrain(IBeastBrain brain)
```

Set the beast's current brain\.

**Parameters:**

`brain` \- the new brain \(non\-null\)

---

### getMood

```
public BeastMood getMood()
```

Fetch the beast's current mood\.

**Returns:**

the beast's current mood \(may be null for default mood\)

---

### setMood

```
public void setMood(BeastMood mood)
```

Set the beast's current mood\.

**Parameters:**

`mood` \- the new mood \(may be null for default mood\)

---

### update

```
public void update()
```

Update this beast to its next step\.

Note: remember that beast's MUST be supplied non\-null brains and packFinders in their constructors\. If either was null, the error is likely to show up here\.

---

### drawTurtle

```
public void drawTurtle(java.awt.Graphics g)
```

New instructions on how to draw the beast\.

**Overrides:**

`drawTurtle` in class `acm.graphics.GTurtle`

---

[Skip navigation links](https://www.cs.ubc.ca/~tmm/courses/111-10/Assign3/doc/Beast.html#skip-navbar_bottom "Skip navigation links")

- **Row 1**

  - **Cell 1 (colspan 2):**
  
    |  |  |  |  |  |  |  |
    | --- | --- | --- | --- | --- | --- | --- |
    | [**Package**](https://www.cs.ubc.ca/~tmm/courses/111-10/Assign3/doc/package-summary.html) |  **Class** | [**Use**](https://www.cs.ubc.ca/~tmm/courses/111-10/Assign3/doc/class-use/Beast.html) | [**Tree**](https://www.cs.ubc.ca/~tmm/courses/111-10/Assign3/doc/package-tree.html) | [**Deprecated**](https://www.cs.ubc.ca/~tmm/courses/111-10/Assign3/doc/deprecated-list.html) | [**Index**](https://www.cs.ubc.ca/~tmm/courses/111-10/Assign3/doc/index-files/index-1.html) | [**Help**](https://www.cs.ubc.ca/~tmm/courses/111-10/Assign3/doc/help-doc.html) |
  
  - **Cell 2 (rowspan 3):**
  
    (empty)

- **Row 2**

  - **Cell 1:**
  
     [**PREV CLASS**](https://www.cs.ubc.ca/~tmm/courses/111-10/Assign3/doc/AllBeastsPack.html "class in &lt;Unnamed&gt;")   [**NEXT CLASS**](https://www.cs.ubc.ca/~tmm/courses/111-10/Assign3/doc/BeastInfo.html "class in &lt;Unnamed&gt;")
  
  - **Cell 2:**
  
    [**FRAMES**](https://www.cs.ubc.ca/~tmm/courses/111-10/Assign3/doc/index.html?Beast.html)    [**NO FRAMES**](https://www.cs.ubc.ca/~tmm/courses/111-10/Assign3/doc/Beast.html)

- **Row 3**

  - **Cell 1:**
  
    SUMMARY: NESTED \| [FIELD](https://www.cs.ubc.ca/~tmm/courses/111-10/Assign3/doc/Beast.html#field_summary) \| [CONSTR](https://www.cs.ubc.ca/~tmm/courses/111-10/Assign3/doc/Beast.html#constructor_summary) \| [METHOD](https://www.cs.ubc.ca/~tmm/courses/111-10/Assign3/doc/Beast.html#method_summary)
  
  - **Cell 2:**
  
    DETAIL: [FIELD](https://www.cs.ubc.ca/~tmm/courses/111-10/Assign3/doc/Beast.html#field_detail) \| [CONSTR](https://www.cs.ubc.ca/~tmm/courses/111-10/Assign3/doc/Beast.html#constructor_detail) \| [METHOD](https://www.cs.ubc.ca/~tmm/courses/111-10/Assign3/doc/Beast.html#method_detail)

---