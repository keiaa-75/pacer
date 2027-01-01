// Add after the norms field:
classificationOrder: z.array(z.string()).min(1),

// Add to the existing .refine() chain:
.refine(data => {
  // Verify all classifications in norms are in classificationOrder
  const allClassifications = new Set<string>();
  for (const normGroup of data.norms) {
    for (const range of normGroup.ranges) {
      allClassifications.add(range.classification);
    }
  }
  
  for (const classification of allClassifications) {
    if (!data.classificationOrder.includes(classification)) {
      return false;
    }
  }
  
  return true;
}, {
  message: 'All classifications must be present in classificationOrder'
})