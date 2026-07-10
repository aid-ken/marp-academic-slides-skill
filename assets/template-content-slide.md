<!-- Content Slide Templates — v2 (use # for slide title, NOT _header) -->

<!-- =========================== -->
<!-- Pattern 1: Text with Bullets -->
<!-- =========================== -->

# セクション名

## スライドタイトル

Brief introduction or context

- Main point 1
  - Supporting detail
- Main point 2
- Main point 3

<div class="bubble">
Key takeaway or conclusion
</div>

---

<!-- =========================== -->
<!-- Pattern 2: Two-Column Comparison -->
<!-- =========================== -->

# 比較

## Before vs. After

<div class="two-columns">
  <div class="column">
    ### Traditional Approach
    - Long training time
    - High resource cost
    - Complex setup
  </div>
  <div class="column">
    ### Our Method
    - <span class="marker">Fast training</span>
    - <span class="marker">Low cost</span>
    - Simple implementation
  </div>
</div>

---

<!-- =========================== -->
<!-- Pattern 3: Image with Description -->
<!-- =========================== -->

# 手法

## System Architecture

![w:700 center](architecture-diagram.png)

- Component A: data preprocessing
- Component B: feature extraction
- Component C: prediction

---

<!-- =========================== -->
<!-- Pattern 4: Mathematical Content -->
<!-- =========================== -->

# 理論的基礎

## Key Equation

The loss function is defined as:

$$
\mathcal{L}(\theta) = \frac{1}{n}\sum_{i=1}^{n} \ell(f_\theta(x_i), y_i) + \lambda R(\theta)
$$

Where:
- $f_\theta$: model parameterized by $\theta$
- $\ell$: loss function
- $R(\theta)$: regularization term with strength $\lambda$

---

<!-- =========================== -->
<!-- Pattern 5: Results Table -->
<!-- =========================== -->

# 結果

## Performance Comparison

| Method | Accuracy | Training Time | Parameters |
|--------|----------|---------------|------------|
| Baseline | 87.3% | 48h | 100M |
| Method A | 91.2% | 24h | 80M |
| **Our Method** | **<span class="marker">95.6%</span>** | **<span class="marker">5h</span>** | **50M** |

<div class="bubble">
Our method achieves best accuracy with significantly reduced complexity
</div>

---

<!-- =========================== -->
<!-- Pattern 6: Process Flow -->
<!-- =========================== -->

# ワークフロー

## Research Pipeline

```
Data Collection → Preprocessing → Feature Engineering → Model Training → Evaluation
```

1. **Data Collection** 📊 — Gather diverse datasets
2. **Preprocessing** 🔧 — Clean and normalize
3. **Model Training** 🚀 — Train with our approach
4. **Evaluation** ✅ — Validate performance

---

<!-- =========================== -->
<!-- Pattern 7: Image + Text Mixed -->
<!-- =========================== -->

# 考察

## Key Findings

<div class="two-columns">
  <div class="column">
    ![w:400](result-graph.png)
    
    **Figure 1:** Performance trends
  </div>
  <div class="column">
    ### Observations
    
    - 📈 Consistent improvement
    - 🎯 Stable convergence
    - ⚡ Fast training
    
    <span class="marker">Best results on Dataset C</span>
  </div>
</div>

---

<!-- =========================== -->
<!-- Pattern 8: Problem Statement -->
<!-- =========================== -->

# 動機

## Research Challenge

### Current Limitations ⚠️
- Existing methods require large datasets 💰
- Training is computationally expensive ⏱️

### Our Goal 🎯
<div class="bubble">
Develop a method achieving high accuracy with limited data and resources
</div>

---

<!-- =========================== -->
<!-- Pattern 9: Code Example -->
<!-- =========================== -->

# 実装

## Simple Implementation

```python
def train_model(data, epochs=100):
    model = create_model()
    optimizer = AdamOptimizer(lr=0.001)
    for epoch in range(epochs):
        loss = model.train_step(data, optimizer)
    return model
```

- ✅ Easy to use API
- ✅ Flexible configuration
- ✅ Efficient training

---

<!-- =========================== -->
<!-- Pattern 10: Conclusion -->
<!-- =========================== -->

# まとめ

## Summary

### Key Contributions
1. 🎯 Novel architecture achieving <span class="marker">95%+ accuracy</span>
2. ⚡ <span class="marker">10x faster</span> training vs baseline
3. 💡 Minimal resource requirements

<div class="bubble">
Our method enables high-accuracy deep learning in resource-constrained environments
</div>

### Future Work
- Extend to additional domains
- Mobile deployment optimization

---

<!-- =========================== -->
<!-- Pattern 11: References -->
<!-- =========================== -->

# 参考文献

> [1] Smith et al. (2023) "Deep Learning Advances" Nature Machine Intelligence
> 
> [2] Johnson & Lee (2024) "Transfer Learning Methods" ICML 2024
> 
> [3] Brown et al. (2023) "Neural Architecture Search" NeurIPS 2023

### Contact
📧 researcher@university.edu
🌐 https://lab.university.edu/project

---

<!-- =========================== -->
<!-- Pattern 12: Questions Slide (lead) -->
<!-- =========================== -->

<!-- _class: lead -->

# Thank You

## Questions?

researcher@university.edu

https://github.com/username/project
